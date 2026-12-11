import assert from "node:assert/strict";
import { test } from "node:test";
import { cisco, host, interfaceName, newSession } from "../src/features/learning/netlab/cli.ts";
import {
  connect,
  createDevice,
  parseMask,
  ping,
  status,
} from "../src/features/learning/netlab/model.ts";
import { labTasks, taskById } from "../src/features/learning/netlab/tasks.ts";

const named = (lab, name) => lab.devices.find((d) => d.name === name);
const setHost = (lab, name, ip, mask, gateway) => ({
  ...lab,
  devices: lab.devices.map((d) =>
    d.name === name ? { ...d, gateway, ports: [{ ...d.ports[0], ip, mask }] } : d,
  ),
});
function type(lab, name, lines) {
  const id = named(lab, name).id;
  let session = newSession();
  const outputs = [];
  for (const line of lines) {
    const result = cisco(lab, id, session, line);
    ({ lab, session } = result);
    outputs.push(result.output);
  }
  return { lab, outputs };
}
const passed = (task, lab) => task.checks.filter((c) => !c.test(lab)).map((c) => c.label);

test("masks and interface names", () => {
  assert.equal(parseMask("255.255.255.0"), 0xffffff00);
  assert.equal(parseMask("255.0.255.0"), undefined);
  assert.equal(interfaceName(["g0/0"]), "G0/0");
  assert.equal(interfaceName(["GigabitEthernet", "0/1"]), "G0/1");
  assert.equal(interfaceName(["fa0/3"]), "Fa0/3");
  assert.equal(interfaceName(["vlan", "1"]), "Vlan1");
});

test("first network: two PCs on a switch ping each other only with valid addresses", () => {
  const task = taskById("first-network");
  let lab = task.starter();
  for (const [kind, x] of [
    ["pc", 100],
    ["pc", 300],
    ["switch", 200],
  ])
    lab = { ...lab, devices: [...lab.devices, createDevice(lab, kind, x, 100)] };
  assert.equal(passed(task, lab).length, 3);
  const [a, b, sw] = lab.devices;
  lab = connect(connect(lab, a.id, sw.id), b.id, sw.id);
  lab = setHost(lab, a.name, "192.168.1.10", "255.255.255.0");
  lab = setHost(lab, b.name, "192.168.1.11", "255.255.255.0");
  assert.deepEqual(passed(task, lab), []);
  assert.deepEqual(ping(lab, a.id, "192.168.1.11").path, [a.id, sw.id, b.id]);
  const other = setHost(lab, b.name, "192.168.2.11", "255.255.255.0");
  assert.match(ping(other, a.id, "192.168.2.11").reason, /shlyuz/);
  assert.match(host(lab, a.id, "ping 192.168.1.11").output, /Received = 4/);
});

test("switch setup through the command line", () => {
  const task = taskById("switch-setup");
  let { lab, outputs } = type(task.starter(), "Switch0", [
    "en",
    "conf t",
    "hostname S1",
    "enable secret cisco",
    "banner motd #Faqat ruxsat etilganlar#",
    "line con 0",
    "password class",
    "login",
    "exit",
    "int vlan 1",
    "ip add 192.168.1.2 255.255.255.0",
    "no shut",
    "end",
  ]);
  assert.match(outputs[11], /changed state to up/);
  assert.deepEqual(passed(task, lab), ["Sozlama saqlangan (copy running-config startup-config)"]);
  ({ lab } = type(lab, "S1", ["enable", "cisco", "copy run start"]));
  assert.deepEqual(passed(task, lab), []);
  assert.equal(type(lab, "S1", ["enable", "wrong"]).outputs[1], "% Access denied");
});

test("ip addressing: router joins two networks", () => {
  const task = taskById("ip-addressing");
  let { lab } = type(task.starter(), "R1", [
    "enable",
    "configure terminal",
    "interface g0/0",
    "ip address 192.168.10.1 255.255.255.0",
    "exit",
    "interface g0/1",
    "ip address 192.168.20.1 255.255.255.0",
    "no shutdown",
    "end",
  ]);
  lab = setHost(lab, "PC-A", "192.168.10.10", "255.255.255.0", "192.168.10.1");
  lab = setHost(lab, "PC-B", "192.168.20.10", "255.255.255.0", "192.168.20.1");
  assert.match(ping(lab, named(lab, "PC-A").id, "192.168.20.10").reason, /no shutdown/);
  ({ lab } = type(lab, "R1", ["en", "conf t", "int g0/0", "no shut", "end"]));
  assert.deepEqual(passed(task, lab), []);
  const brief = type(lab, "R1", ["en", "show ip interface brief"]).outputs[1];
  assert.match(brief, /GigabitEthernet0\/0\s+192\.168\.10\.1\s+YES manual up\s+up/);
  assert.equal(brief.split("\n").length, 3, "a Cisco 1941 has two onboard ports");
  const fresh = createDevice({ devices: [], links: [] }, "router", 0, 0);
  assert.deepEqual(status(lab, fresh, fresh.ports[0]), {
    status: "administratively down",
    protocol: "down",
  });
  const sw = createDevice({ devices: [], links: [] }, "switch", 0, 0);
  assert.equal(sw.ports.length, 26, "a 2960-24TT has 24 FastEthernet and 2 GigabitEthernet ports");
  const noReturn = setHost(lab, "PC-B", "192.168.20.10", "255.255.255.0", undefined);
  assert.match(
    ping(noReturn, named(noReturn, "PC-A").id, "192.168.20.10").reason,
    /Javob qaytmadi/,
  );
});

test("every task has steps, checks and a lesson", () => {
  assert.equal(labTasks.length, 3);
  for (const task of labTasks) {
    assert.ok(task.steps.length && task.checks.length && task.lessonId.startsWith("net-"));
    assert.ok(
      task.checks.some((check) => !check.test(task.starter())),
      task.id + " starts unsolved",
    );
  }
});
