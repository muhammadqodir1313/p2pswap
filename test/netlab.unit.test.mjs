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
  assert.equal(labTasks.length, 13);
  for (const task of labTasks) {
    assert.ok(task.steps.length && task.checks.length && task.lesson.length >= 3);
    assert.ok(
      task.lesson.some((step) => step.kind === "quiz"),
      task.id + " has a question",
    );
    assert.ok(
      task.checks.some((check) => !check.test(task.starter())),
      task.id + " starts unsolved",
    );
  }
});

test("VLANs isolate ports on one switch", () => {
  const task = taskById("vlan-basics");
  let lab = task.starter();
  const pcA = named(lab, "PC-A").id;
  assert.ok(ping(lab, pcA, "192.168.1.13").ok, "one flat VLAN before configuration");
  let out;
  ({ lab, outputs: out } = type(lab, "S1", [
    "en",
    "conf t",
    "vlan 10",
    "name SOTUV",
    "exit",
    "vlan 20",
    "name BUXGALTERIYA",
    "exit",
    "int fa0/1",
    "switchport mode access",
    "switchport access vlan 10",
    "int fa0/2",
    "sw acc vlan 10",
    "int fa0/3",
    "switchport access vlan 20",
    "int fa0/4",
    "switchport access vlan 30",
  ]));
  assert.equal(out.at(-1), "% Access VLAN does not exist. Creating vlan 30");
  assert.equal(task.checks.filter((c) => c.test(lab)).length, 4, "Fa0/4 is still in VLAN 30");
  ({ lab, outputs: out } = type(lab, "S1", [
    "en",
    "conf t",
    "int fa0/4",
    "sw acc vlan 20",
    "do show vlan brief",
  ]));
  assert.match(out.at(-1), /^10\s+SOTUV\s+active\s+Fa0\/1, Fa0\/2$/m);
  assert.match(out.at(-1), /^20\s+BUXGALTERIYA\s+active\s+Fa0\/3, Fa0\/4$/m);
  assert.deepEqual(passed(task, lab), []);
  assert.ok(!ping(lab, pcA, "192.168.1.13").ok);
});

test("router-on-a-stick joins VLANs over a trunk", () => {
  const task = taskById("inter-vlan");
  let lab = task.starter();
  let out;
  ({ lab, outputs: out } = type(lab, "R1", [
    "en",
    "conf t",
    "int g0/0",
    "no shut",
    "int g0/0.10",
    "ip address 192.168.10.1 255.255.255.0",
  ]));
  assert.match(out.at(-1), /only allowed if that/);
  ({ lab } = type(lab, "R1", [
    "en",
    "conf t",
    "int g0/0.10",
    "encapsulation dot1Q 10",
    "ip address 192.168.10.1 255.255.255.0",
    "int g0/0.20",
    "encapsulation dot1q 20",
    "ip add 192.168.20.1 255.255.255.0",
  ]));
  const pcA = named(lab, "PC-A").id;
  assert.ok(!ping(lab, pcA, "192.168.20.10").ok, "no trunk yet: tagged frames are dropped");
  ({ lab, outputs: out } = type(lab, "S1", [
    "en",
    "conf t",
    "int fa0/3",
    "switchport mode trunk",
    "end",
    "show interfaces trunk",
  ]));
  assert.match(out.at(-1), /Fa0\/3\s+on\s+802\.1q\s+trunking\s+1/);
  assert.deepEqual(passed(task, lab), []);
  const path = ping(lab, pcA, "192.168.20.10").path.map(
    (id) => lab.devices.find((d) => d.id === id).name,
  );
  assert.deepEqual(path, ["PC-A", "S1", "R1", "S1", "PC-B"]);
});

test("static routes are needed in both directions", () => {
  const task = taskById("static-routing");
  let lab = task.starter();
  const pcA = named(lab, "PC-A").id;
  assert.match(ping(lab, pcA, "192.168.2.10").reason, /ip route kerak/);
  let out;
  ({ lab, outputs: out } = type(lab, "R1", [
    "en",
    "conf t",
    "ip route 192.168.2.0 255.255.255.0 10.0.0.2",
    "end",
    "show ip route",
  ]));
  assert.match(out.at(-1), /^S {4}192\.168\.2\.0\/24 \[1\/0\] via 10\.0\.0\.2$/m);
  assert.match(out.at(-1), /^C {4}10\.0\.0\.0\/30 is directly connected, GigabitEthernet0\/1$/m);
  assert.match(ping(lab, pcA, "192.168.2.10").reason, /Javob qaytmadi/);
  ({ lab } = type(lab, "R2", ["en", "conf t", "ip route 192.168.1.0 255.255.255.0 10.0.0.1"]));
  assert.deepEqual(passed(task, lab), []);
  assert.ok(
    type(lab, "R1", ["en", "ping 192.168.2.10"]).outputs[1].includes("!!!!!"),
    "router pings via its static route",
  );
  ({ lab } = type(lab, "R1", ["en", "conf t", "no ip route 192.168.2.0 255.255.255.0 10.0.0.2"]));
  assert.ok(!ping(lab, pcA, "192.168.2.10").ok);
});

const allPass = (task, lab) => task.checks.map((c) => [c.label, c.test(lab)]);
const notDone = (task, lab) =>
  allPass(task, lab)
    .filter(([, ok]) => !ok)
    .map(([label]) => label);
const priv = (lines) => ["enable", "configure terminal", ...lines, "end"];

test("DHCP: router pool gives addresses after the excluded range", () => {
  const task = taskById("dhcp");
  let lab = task.starter();
  assert.match(host(lab, named(lab, "PC-A").id, "ipconfig /renew").output, /DHCP request failed/);
  ({ lab } = type(
    lab,
    "R1",
    priv([
      "ip dhcp excluded-address 192.168.1.1 192.168.1.10",
      "ip dhcp pool OFIS",
      "network 192.168.1.0 255.255.255.0",
      "default-router 192.168.1.1",
      "dns-server 192.168.1.1",
    ]),
  ));
  for (const name of ["PC-A", "PC-B"])
    ({ lab } = host(lab, named(lab, name).id, "ipconfig /renew"));
  assert.equal(named(lab, "PC-A").ports[0].ip, "192.168.1.11");
  assert.equal(named(lab, "PC-B").ports[0].ip, "192.168.1.12");
  assert.equal(named(lab, "PC-A").dns, "192.168.1.1");
  assert.deepEqual(notDone(task, lab), []);
  const shown = type(lab, "R1", ["enable", "show ip dhcp binding"]).outputs[1];
  assert.match(shown, /192\.168\.1\.11\s+PC-A/);
  assert.match(type(lab, "R1", ["enable", "show running-config"]).outputs[1], /ip dhcp pool OFIS/);
});

test("DNS: names resolve only with a record, the service and the client setting", () => {
  const task = taskById("dns");
  let lab = task.starter();
  const pc = () => named(lab, "PC-A").id;
  assert.match(host(lab, pc(), "ping sayt.nur.local").output, /could not find host/);
  ({ lab } = type(lab, "R1", priv(["ip host sayt.nur.local 192.168.1.20"])));
  lab = setHost(lab, "PC-A", "192.168.1.10", "255.255.255.0", "192.168.1.1");
  lab = {
    ...lab,
    devices: lab.devices.map((d) => (d.name === "PC-A" ? { ...d, dns: "192.168.1.1" } : d)),
  };
  assert.match(host(lab, pc(), "nslookup sayt.nur.local").output, /ip dns server/);
  ({ lab } = type(lab, "R1", priv(["ip dns server"])));
  assert.match(host(lab, pc(), "nslookup sayt.nur.local").output, /Address:\s+192\.168\.1\.20$/);
  assert.match(
    host(lab, pc(), "ping sayt.nur.local").output,
    /Pinging sayt\.nur\.local \[192\.168\.1\.20\]/,
  );
  assert.deepEqual(notDone(task, lab), []);
});

test("ACL: standard list blocks one host and keeps the implicit deny", () => {
  const task = taskById("acl");
  let lab = task.starter();
  const pingServer = (name) => ping(lab, named(lab, name).id, "192.168.20.10").ok;
  assert.ok(pingServer("PC-A") && pingServer("PC-B"));
  ({ lab } = type(
    lab,
    "R1",
    priv(["access-list 1 deny host 192.168.10.10", "interface g0/1", "ip access-group 1 out"]),
  ));
  // Only a deny line: the hidden deny any stops PC-B too.
  assert.ok(!pingServer("PC-A") && !pingServer("PC-B"));
  assert.match(ping(lab, named(lab, "PC-B").id, "192.168.20.10").reason, /yashirin deny/);
  ({ lab } = type(lab, "R1", priv(["access-list 1 permit any"])));
  assert.ok(!pingServer("PC-A") && pingServer("PC-B"));
  assert.match(
    type(lab, "R1", ["enable", "show access-lists"]).outputs[1],
    /10 deny host 192\.168\.10\.10\n\s+20 permit any/,
  );
  assert.deepEqual(notDone(task, lab), []);
});

test("OSPF: three routers learn every network once all run it", () => {
  const task = taskById("ospf");
  let lab = task.starter();
  const ospf = (name, nets) =>
    ({ lab } = type(
      lab,
      name,
      priv(["router ospf 1", ...nets.map((n) => "network " + n + " area 0")]),
    ));
  ospf("R1", ["192.168.1.0 0.0.0.255", "10.0.0.0 0.0.0.3"]);
  ospf("R3", ["10.0.0.4 0.0.0.3", "192.168.3.0 0.0.0.255"]);
  assert.ok(!ping(lab, named(lab, "PC-A").id, "192.168.3.10").ok, "R2 not in OSPF yet");
  ospf("R2", ["10.0.0.0 0.0.0.3", "10.0.0.4 0.0.0.3"]);
  assert.deepEqual(notDone(task, lab), []);
  const routes = type(lab, "R1", ["enable", "show ip route"]).outputs[1];
  assert.match(routes, /O {4}192\.168\.3\.0\/24 \[110\/3\] via 10\.0\.0\.2/);
  assert.match(
    type(lab, "R2", ["enable", "show ip ospf neighbor"]).outputs[1],
    /R1 .*FULL[\s\S]*R3 .*FULL/,
  );
  // A wrong area keeps the routers apart.
  ({ lab } = type(
    lab,
    "R3",
    priv([
      "router ospf 1",
      "no network 10.0.0.4 0.0.0.3 area 0",
      "network 10.0.0.4 0.0.0.3 area 1",
    ]),
  ));
  assert.ok(!ping(lab, named(lab, "PC-A").id, "192.168.3.10").ok);
});

test("fault: office — a shut port and a wrong gateway, each named by the hint", () => {
  const task = taskById("fault-office");
  let lab = task.starter();
  const toServer = (name) => ping(lab, named(lab, name).id, "192.168.2.10");
  assert.match(toServer("PC-A").reason, /R1 G0\/1: interfeys o‘chiq/);
  assert.match(toServer("PC-B").reason, /shlyuz 192\.168\.1\.254 javob bermadi/);
  ({ lab } = type(lab, "R1", priv(["interface g0/1", "no shutdown"])));
  assert.ok(toServer("PC-A").ok && !toServer("PC-B").ok);
  lab = setHost(lab, "PC-B", "192.168.1.11", "255.255.255.0", "192.168.1.1");
  assert.deepEqual(notDone(task, lab), []);
});

test("fault: VLAN — wrong access VLAN, missing trunk and wrong dot1Q tag", () => {
  const task = taskById("fault-vlan");
  let lab = task.starter();
  const toB = () => ping(lab, named(lab, "PC-A").id, "192.168.20.10").ok;
  ({ lab } = type(lab, "S1", priv(["interface fa0/3", "switchport mode trunk"])));
  ({ lab } = type(lab, "S1", priv(["interface fa0/2", "switchport access vlan 20"])));
  assert.ok(!toB(), "the router tag is still wrong");
  ({ lab } = type(lab, "R1", priv(["interface g0/0.20", "encapsulation dot1Q 20"])));
  assert.deepEqual(notDone(task, lab), []);
});

test("fault: routing — wrong network on R1 and a wrong next hop on R2", () => {
  const task = taskById("fault-routing");
  let lab = task.starter();
  const toB = () => ping(lab, named(lab, "PC-A").id, "192.168.2.10");
  assert.match(toB().reason, /R1: 192\.168\.2\.10 tarmog‘iga yo‘l yo‘q/);
  ({ lab } = type(
    lab,
    "R1",
    priv([
      "no ip route 192.168.3.0 255.255.255.0 10.0.0.2",
      "ip route 192.168.2.0 255.255.255.0 10.0.0.2",
    ]),
  ));
  assert.match(toB().reason, /Javob qaytmadi.*10\.0\.0\.3/);
  ({ lab } = type(
    lab,
    "R2",
    priv([
      "no ip route 192.168.1.0 255.255.255.0 10.0.0.3",
      "ip route 192.168.1.0 255.255.255.0 10.0.0.1",
    ]),
  ));
  assert.deepEqual(notDone(task, lab), []);
});
