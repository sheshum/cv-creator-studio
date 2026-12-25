import { describe, expect, it } from "vitest";
import { SECTIONS } from "./catalog";
import { addSection, ContentError, emptyContent, MAX_ENTRIES, normalizeEntries, removeSection, setEntries, setPersonal } from "./content";

describe("setPersonal", () => {
  it("trims values and drops fields that are not declared", () => {
    const content = setPersonal(emptyContent(), { fullName: "  Ana ", admin: "yes" });

    expect(content.personal).toEqual({
      fullName: "Ana",
      headline: "",
      email: "",
      phone: "",
      location: "",
      website: "",
    });
  });

  it("refuses a full name of only spaces", () => {
    expect(() => setPersonal(emptyContent(), { fullName: "   " })).toThrow(
      new ContentError('Personal details: "Full name" is required'),
    );
  });
});

describe("normalizeEntries", () => {
  it("drops entries with every field blank", () => {
    expect(normalizeEntries(SECTIONS.skills, [{ name: "SQL" }, { name: " " }])).toEqual([{ name: "SQL" }]);
  });
});

describe("addSection", () => {
  it("changes nothing when the section is already there", () => {
    const withSkills = addSection(emptyContent(), "skills");

    expect(withSkills.sections).toEqual([{ type: "skills", entries: [] }]);
    expect(addSection(withSkills, "skills")).toBe(withSkills);
  });
});

describe("setEntries", () => {
  it("refuses entries for a section that has not been added", () => {
    expect(() => setEntries(emptyContent(), "skills", [{ name: "SQL" }])).toThrow(
      new ContentError('Section "skills" has not been added'),
    );
  });

  it("accepts the maximum number of entries and refuses one more", () => {
    const withSkills = addSection(emptyContent(), "skills");
    const skills = Array.from({ length: MAX_ENTRIES }, (_, index) => ({ name: `Skill ${index}` }));

    expect(setEntries(withSkills, "skills", skills).sections[0].entries).toEqual(skills);
    expect(() => setEntries(withSkills, "skills", [...skills, { name: "One more" }])).toThrow(
      new ContentError(`Skills: at most ${MAX_ENTRIES} entries`),
    );
  });
});

describe("removeSection", () => {
  it("removes only the given section", () => {
    const content = addSection(addSection(emptyContent(), "skills"), "education");

    expect(removeSection(content, "skills").sections).toEqual([{ type: "education", entries: [] }]);
  });
});
