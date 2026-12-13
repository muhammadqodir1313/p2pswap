// In-process deployment model only. No network, SDKs, credentials or production imports.
export function rehearseCutover() {
  let phase = "legacy";
  let sessionOpen = true;
  const blocked = new Set();
  const rooms = { main: ["A", "B"], restricted: ["A", "D"] };
  const subscriptions = new Map();
  const replacement = new Set();
  const steps = [];
  const allowed = (id, protocol, room) =>
    phase === "live" &&
    protocol === 1 &&
    rooms[room]?.includes(id) &&
    sessionOpen &&
    !rooms[room].some((uid) => blocked.has(uid));
  const check = (condition, description) => {
    if (!condition) throw new Error("Simulation failed: " + description);
    steps.push(description);
  };
  const transition = (from, to) => {
    if (phase !== from) return false;
    phase = to;
    return true;
  };
  const legacyOpen = () => phase === "legacy" || phase === "ready";
  const subscribe = (id) => {
    if (!legacyOpen()) return false;
    subscriptions.set(id, []);
    return true;
  };
  const publish = (id, event) => {
    if (!legacyOpen() || !subscriptions.has(id)) return false;
    for (const queue of subscriptions.values()) queue.push(event);
    return true;
  };
  const receive = (id) => (legacyOpen() ? subscriptions.get(id)?.shift() : undefined);
  const join = (id, version, room = "main") => {
    if (!allowed(id, version, room)) return false;
    replacement.add(room + ":" + id);
    return true;
  };
  const canExchange = (id, room = "main") =>
    replacement.has(room + ":" + id) && allowed(id, 1, room);
  const activate = () => subscriptions.size === 0 && transition("verified", "live");

  check(
    subscribe("E") && subscribe("A") && publish("A", "before") && receive("E") === "before",
    "old client initially receives",
  );
  check(!join("A", 1) && !activate(), "replacement inactive before preparation");
  check(transition("legacy", "ready") && !activate(), "authorization ready alone cannot activate");
  publish("A", "queued");
  check(transition("ready", "retiring"), "legacy ingress and egress retired");
  check(
    !subscribe("C") && !publish("A", "after") && receive("E") === undefined,
    "join, publish and queued receive denied",
  );
  check(subscriptions.size === 2 && !activate(), "existing subscriptions still require eviction");
  subscriptions.clear();
  check(!subscribe("E") && subscriptions.size === 0, "evicted old client cannot reconnect");
  check(
    transition("retiring", "verified") && activate(),
    "replacement activates after denial verification",
  );
  blocked.add("D");
  check(
    join("A", 1) &&
      join("B", 1) &&
      !join("A", 0) &&
      !join("E", 0) &&
      !join("C", 1) &&
      !join("D", 1, "restricted"),
    "separate protocol, membership and restriction checks",
  );
  blocked.add("B");
  check(!canExchange("A") && !canExchange("B"), "both directions denied after block");
  sessionOpen = false;
  blocked.clear();
  check(!join("A", 1) && !canExchange("B"), "closed session denies reconnect and delivery");
  check(transition("live", "halted"), "cutover failure disables replacement");
  replacement.clear();
  check(!subscribe("E") && !activate() && !join("A", 1), "rollback leaves both routes closed");
  check(
    transition("halted", "retiring") &&
      !subscribe("E") &&
      subscriptions.size === 0 &&
      transition("retiring", "verified") &&
      activate(),
    "roll forward rechecks retirement",
  );
  return {
    simulated: true,
    phase,
    legacySubscriptions: subscriptions.size,
    replacementSessions: replacement.size,
    steps,
  };
}
