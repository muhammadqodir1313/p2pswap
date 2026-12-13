export const demoPeople = [
  {
    role: "A",
    email: "aziz@peerswap-demo.example.test",
    first: "Abdullajonov",
    last: "Muhammadqodir",
    teach: ["SQL", "Excel"],
    learn: ["React", "Frontend Development"],
    offeredLevels: { SQL: "intermediate", Excel: "advanced" },
  },
  {
    role: "B",
    email: "madina@peerswap-demo.example.test",
    first: "Baxodirov",
    last: "Javlonbek",
    teach: ["React", "Frontend Development"],
    learn: ["SQL"],
    offeredLevels: { React: "advanced", "Frontend Development": "advanced" },
  },
];
export const demoName = (person) => person.first + " " + person.last;
export const demoLabel = (person) => "User " + person.role + " — " + demoName(person);
export const previousDemoNames = { A: "Aziz Karimov", B: "Madina Rahimova" };
/** Vault labels can be historical; identity keys and passwords must remain untouched. */
export function currentDemoCredentials(state) {
  if (state.users?.length !== 2) throw Error("FAIL ambiguous synthetic vault identities");
  return {
    ...state,
    users: demoPeople.map((p) => {
      const matches = state.users.filter((u) => u.email === p.email && u.role === p.role);
      if (matches.length !== 1 || typeof matches[0].password !== "string" || !matches[0].password)
        throw Error("FAIL unexpected synthetic vault identity");
      return { ...matches[0], ...p };
    }),
  };
}
export function validateIdentityRecord(person, user, profile) {
  if (user.email !== person.email || !user.uid || profile?.id !== user.uid || user.disabled)
    throw Error("FAIL synthetic identity ownership mismatch");
  const profileName = [profile.first_name, profile.last_name].join(" ");
  const allowed = [previousDemoNames[person.role], demoName(person)];
  if (!allowed.includes(profileName) || (user.displayName && !allowed.includes(user.displayName)))
    throw Error("FAIL unexpected synthetic display name");
  if (!validDemoProfile({ ...profile, first_name: person.first, last_name: person.last }, person))
    throw Error("FAIL synthetic profile skills/language mismatch");
}
export function validDemoProfile(profile, person) {
  return (
    profile?.first_name === person.first &&
    profile?.last_name === person.last &&
    JSON.stringify(profile.teach) === JSON.stringify(person.teach) &&
    JSON.stringify(profile.learn) === JSON.stringify(person.learn) &&
    profile.spokenLanguages?.includes("O'zbekcha") &&
    Object.entries(person.offeredLevels).every(
      ([skill, level]) => profile.offeredLevels?.[skill] === level,
    )
  );
}
