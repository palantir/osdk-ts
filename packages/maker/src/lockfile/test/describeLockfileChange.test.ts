/*
 * Copyright 2026 Palantir Technologies, Inc. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import { describe, expect, it } from "vitest";

import {
  describeBreakingChange,
  describeWarning,
} from "../describeLockfileChange.js";
import type {
  LockedInstruction,
  LockedProperty,
} from "../OntologySchemaLockfile.js";
import type {
  LockfileBreakingChange,
  TargetState,
} from "../validateOntologySchemaLockfile.js";

const OPTIONAL_STRING: LockedProperty = { type: "string", required: false };

describe("describeBreakingChange", () => {
  function ambiguous(
    instructions: LockedInstruction[],
    targets: TargetState[],
  ): string {
    return describeBreakingChange({
      code: "ambiguousDisappearance",
      interfaceApiName: "Person",
      transitionId: "requireLastName",
      targets,
      instructions,
    });
  }

  it("names every instruction when a transition bundles several", () => {
    expect(
      ambiguous(
        [
          { type: "addRequiredProperty", property: "lastName" },
          { type: "addRequiredProperty", property: "email" },
        ],
        [
          {
            kind: "property",
            apiName: "lastName",
            previous: OPTIONAL_STRING,
            next: undefined,
          },
          {
            kind: "property",
            apiName: "email",
            previous: OPTIONAL_STRING,
            next: undefined,
          },
        ],
      ),
    ).toContain(
      'To finalize it, set "lastName" to `required: true`, and set "email" to ' +
        "`required: true`.",
    );
  });

  it("phrases the deletion advice over the target properties", () => {
    expect(
      ambiguous(
        [{ type: "addRequiredProperty", property: "lastName" }],
        [
          {
            kind: "property",
            apiName: "lastName",
            previous: OPTIONAL_STRING,
            next: undefined,
          },
        ],
      ),
    ).toContain(
      'To delete it, leave "lastName" exactly as the lockfile records it.',
    );
  });

  it("says a transition targeting no property cannot be read either way", () => {
    expect(
      ambiguous([{ type: "addRequiredProperty", property: "x" }], []),
    ).toContain("it targets nothing in the interface's schema");
  });

  describe("remediation", () => {
    it.each<{
      name: string;
      breakingChange: LockfileBreakingChange;
      expected: string;
    }>([
      {
        name: "a removed property",
        breakingChange: {
          code: "propertyRemoved",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
        },
        expected: 'Restore "lastName" to the interface.',
      },
      {
        name: "a newly extended interface",
        breakingChange: {
          code: "interfaceExtensionAdded",
          interfaceApiName: "Person",
          extendedInterfaceApiName: "com.palantir.Named",
        },
        expected: 'Stop extending "com.palantir.Named".',
      },
      {
        name: "a changed property type",
        breakingChange: {
          code: "propertyTypeChanged",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
          previousType: "string",
          nextType: "integer",
        },
        expected:
          'Restore "lastName" to "string"; to publish the new type, declare it as a new property ' +
          "under a different api name.",
      },
      {
        name: "a property that became arrayed",
        breakingChange: {
          code: "propertyTypeChanged",
          interfaceApiName: "Person",
          propertyApiName: "nicknames",
          previousType: "string",
          nextType: { type: "array", subtype: "string" },
        },
        expected:
          'property "nicknames" changed type from "string" to "string"[]',
      },
      {
        name: "a property handed over to a shared property type",
        breakingChange: {
          code: "propertyDeclarationChanged",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
          previousDeclaration: "interface",
          nextDeclaration: "sharedPropertyType",
        },
        expected:
          'property "lastName" moved from defined on the interface to backed by a shared ' +
          "property type",
      },
      {
        name: "a property taken back from a shared property type",
        breakingChange: {
          code: "propertyDeclarationChanged",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
          previousDeclaration: "sharedPropertyType",
          nextDeclaration: "interface",
        },
        expected: 'Declare "lastName" backed by a shared property type again.',
      },
      {
        name: "a property whose shared property type moved namespace",
        breakingChange: {
          code: "propertyNamespaceChanged",
          interfaceApiName: "Person",
          previousPropertyApiName: "com.palantir.lastName",
          nextPropertyApiName: "com.example.lastName",
        },
        expected:
          'property "lastName" is now backed by shared property type ' +
          '"com.example.lastName" rather than "com.palantir.lastName"',
      },
      {
        name: "restoring a shared property type that moved namespace",
        breakingChange: {
          code: "propertyNamespaceChanged",
          interfaceApiName: "Person",
          previousPropertyApiName: "com.palantir.lastName",
          nextPropertyApiName: "com.example.lastName",
        },
        expected: 'Back "lastName" with "com.palantir.lastName" again.',
      },
      {
        name: "a property that started forbidding nulls",
        breakingChange: {
          code: "nullabilityTightened",
          interfaceApiName: "Person",
          propertyApiName: "name",
          previousNullability: { noNulls: false, noEmptyCollections: false },
          nextNullability: { noNulls: true, noEmptyCollections: false },
        },
        expected:
          'property "name" tightened its nullability from unconstrained to no nulls',
      },
      {
        name: "a property that started forbidding both",
        breakingChange: {
          code: "nullabilityTightened",
          interfaceApiName: "Person",
          propertyApiName: "name",
          previousNullability: { noNulls: true, noEmptyCollections: false },
          nextNullability: { noNulls: true, noEmptyCollections: true },
        },
        expected: 'Restore "name" to no nulls.',
      },
      {
        name: "a property newly bound to a value type",
        breakingChange: {
          code: "valueTypeChanged",
          interfaceApiName: "Person",
          propertyApiName: "ssn",
          previousValueType: undefined,
          nextValueType: {
            packageNamespace: "com.example",
            apiName: "Ssn",
          },
        },
        expected:
          'property "ssn" changed its value type from none to com.example/Ssn',
      },
      {
        name: "a property rebound to a different value type",
        breakingChange: {
          code: "valueTypeChanged",
          interfaceApiName: "Person",
          propertyApiName: "ssn",
          previousValueType: {
            packageNamespace: "com.example",
            apiName: "Ssn",
          },
          nextValueType: {
            packageNamespace: "com.example",
            apiName: "Ein",
          },
        },
        expected: 'Restore "ssn" to com.example/Ssn.',
      },
      {
        name: "a property that gained a type class",
        breakingChange: {
          code: "propertyTypeClassesChanged",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
          previousTypeClasses: [],
          nextTypeClasses: [{ kind: "render_hint", name: "SORTABLE" }],
        },
        expected:
          'property "lastName" changed type classes from none to ' +
          "render_hint/SORTABLE",
      },
      {
        name: "a property that lost a type class",
        breakingChange: {
          code: "propertyTypeClassesChanged",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
          previousTypeClasses: [{ kind: "render_hint", name: "SORTABLE" }],
          nextTypeClasses: [],
        },
        expected: 'Restore "lastName" to render_hint/SORTABLE.',
      },
      {
        name: "a property newly constrained to the primary key",
        breakingChange: {
          code: "primaryKeyConstraintChanged",
          interfaceApiName: "Person",
          propertyApiName: "id",
          previousConstraint: "NO_RESTRICTION",
          nextConstraint: "MUST_BE_PK",
        },
        expected:
          'property "id" changed its primary key constraint from unconstrained to `MUST_BE_PK`',
      },
      {
        name: "a property whose primary key constraint was swapped",
        breakingChange: {
          code: "primaryKeyConstraintChanged",
          interfaceApiName: "Person",
          propertyApiName: "id",
          previousConstraint: "MUST_BE_PK",
          nextConstraint: "CANNOT_BE_PK",
        },
        expected: 'Restore "id" to `MUST_BE_PK`.',
      },
    ])(
      "tells the author what to do about $name",
      ({ breakingChange, expected }) => {
        expect(describeBreakingChange(breakingChange)).toContain(expected);
      },
    );

    it.each<{ name: string; breakingChange: LockfileBreakingChange }>([
      {
        name: "an existing property becoming required",
        breakingChange: {
          code: "propertyBecameRequired",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
        },
      },
      {
        name: "a new required property",
        breakingChange: {
          code: "requiredPropertyAdded",
          interfaceApiName: "Person",
          propertyApiName: "lastName",
        },
      },
    ])("suggests a transition for $name", ({ breakingChange }) => {
      expect(describeBreakingChange(breakingChange)).toContain(
        '{ id: "require-lastName", title: "Require lastName", ' +
          'gracePeriod: { type: "afterInstall", days: 30 }, ' +
          'instructions: [{ type: "addRequiredProperty", property: "lastName" }] }',
      );
    });
  });

  describe("action type constraints", () => {
    const SUGGESTED =
      '{ id: "require-sendEmail", title: "Require sendEmail", ' +
      'gracePeriod: { type: "afterInstall", days: 30 }, ' +
      'instructions: [{ type: "addRequiredActionTypeConstraint", actionTypeConstraint: "sendEmail" }] }';

    it.each<LockfileBreakingChange>([
      {
        code: "actionTypeConstraintBecameRequired",
        interfaceApiName: "Person",
        actionTypeConstraintApiName: "com.example.sendEmail",
      },
      {
        code: "requiredActionTypeConstraintAdded",
        interfaceApiName: "Person",
        actionTypeConstraintApiName: "com.example.sendEmail",
      },
    ])("suggests the transition to declare for $code", (breakingChange) => {
      const message = describeBreakingChange(breakingChange);
      expect(message).toContain(SUGGESTED);
      expect(message).toContain("`requireImplementation: false`");
      expect(message).not.toContain("com.example.sendEmail");
    });

    const subject = {
      interfaceApiName: "Person",
      actionTypeConstraintApiName: "com.example.sendEmail",
      parameterApiName: "subject",
    };

    it.each<[LockfileBreakingChange, string]>([
      [
        { code: "parameterBecameRequired", ...subject },
        "`requireImplementation: false`",
      ],
      [
        { code: "requiredParameterAdded", ...subject },
        "`requireImplementation: false`",
      ],
      [
        { code: "parameterBecameRequiredOnConcreteAction", ...subject },
        "`isRequiredParameterOnConcreteAction: false`",
      ],
    ])(
      "names the parameter and authored constraint for $0.code, with no migration to suggest",
      (breakingChange, fix) => {
        const message = describeBreakingChange(breakingChange);
        expect(message).toContain('parameter "subject"');
        expect(message).toContain('action type constraint "sendEmail"');
        expect(message).toContain(
          "no currently-supported interface schema migration can phase that in",
        );
        expect(message).toContain(fix);
        expect(message).not.toContain("com.example.sendEmail");
      },
    );

    it("explains an ambiguous disappearance over the target constraint", () => {
      const message = ambiguous(
        [
          {
            type: "addRequiredActionTypeConstraint",
            actionTypeConstraint: "com.example.sendEmail",
          },
        ],
        [
          {
            kind: "actionTypeConstraint",
            apiName: "com.example.sendEmail",
            previous: { requireImplementation: false },
            next: undefined,
          },
        ],
      );
      expect(message).toContain(
        'Instead, action type constraint "sendEmail" was removed from the interface.',
      );
      expect(message).toContain(
        'To finalize it, set "sendEmail" to `requireImplementation: true`.',
      );
      expect(message).toContain(
        'To delete it, leave "sendEmail" exactly as the lockfile records it.',
      );
    });
  });

  describe("link type constraints", () => {
    const SUGGESTED =
      '{ id: "require-manager", title: "Require manager", ' +
      'gracePeriod: { type: "afterInstall", days: 30 }, ' +
      'instructions: [{ type: "addRequiredLinkTypeConstraint", linkTypeConstraint: "manager" }] }';

    it.each<LockfileBreakingChange>([
      {
        code: "linkTypeConstraintBecameRequired",
        interfaceApiName: "Person",
        linkTypeConstraintApiName: "com.example.manager",
      },
      {
        code: "requiredLinkTypeConstraintAdded",
        interfaceApiName: "Person",
        linkTypeConstraintApiName: "com.example.manager",
      },
    ])("suggests the transition to declare for $code", (breakingChange) => {
      const message = describeBreakingChange(breakingChange);
      expect(message).toContain('link type constraint "manager"');
      expect(message).toContain(SUGGESTED);
      expect(message).toContain("`required: false`");
      expect(message).not.toContain("com.example.manager");
    });

    const requireManager: LockedInstruction = {
      type: "addRequiredLinkTypeConstraint",
      linkTypeConstraint: "com.example.manager",
    };

    it.each([
      [
        "was removed",
        undefined,
        'Instead, link type constraint "manager" was removed from the interface.',
      ],
      [
        "drifted",
        { required: true },
        'Instead, "manager" is `required: true`.',
      ],
    ] as const)(
      "explains an ambiguous disappearance where the target link %s",
      (_name, next, drift) => {
        const message = ambiguous(
          [requireManager],
          [
            {
              kind: "linkTypeConstraint",
              apiName: "com.example.manager",
              previous: { required: false },
              next,
            },
          ],
        );
        expect(message).toContain(drift);
        expect(message).toContain(
          'To finalize it, set "manager" to `required: true`.',
        );
        expect(message).toContain(
          'To delete it, leave "manager" exactly as the lockfile records it.',
        );
        expect(message).not.toContain("com.example.manager");
      },
    );

    it("names the target link of a changed instruction as authored", () => {
      const message = describeBreakingChange({
        code: "instructionsChanged",
        interfaceApiName: "Person",
        transitionId: "requireManager",
        previousInstructions: [requireManager],
        nextInstructions: [
          {
            type: "addRequiredLinkTypeConstraint",
            linkTypeConstraint: "com.example.employer",
          },
        ],
      });
      expect(message).toContain(
        'from [addRequiredLinkTypeConstraint("manager")] to ' +
          '[addRequiredLinkTypeConstraint("employer")]',
      );
    });

    it("points out that a link is required unless declared otherwise", () => {
      expect(
        describeBreakingChange({
          code: "requiredLinkTypeConstraintAdded",
          interfaceApiName: "Person",
          linkTypeConstraintApiName: "com.example.manager",
        }),
      ).toContain("`required: true` unless declared otherwise");
    });
  });

  describe("replacement", () => {
    it("names the replacement of a changed replace instruction", () => {
      expect(
        describeBreakingChange({
          code: "instructionsChanged",
          interfaceApiName: "Person",
          transitionId: "replace",
          previousInstructions: [
            {
              type: "replace",
              replacement: { interfaceType: "com.example.PersonV2" },
            },
          ],
          nextInstructions: [
            {
              type: "replace",
              replacement: { interfaceType: "com.example.PersonV3" },
            },
          ],
        }),
      ).toContain(
        'from [replace("com.example.PersonV2")] to [replace("com.example.PersonV3")]',
      );
    });
  });

  describe("authored names", () => {
    // A shared property type publishes under a namespaced api name, which the lockfile records
    // verbatim, but the author keys it by the un-namespaced name.
    const NAMESPACED = "com.example.lastName";

    it("suggests a transition the author can actually paste", () => {
      expect(
        describeBreakingChange({
          code: "requiredPropertyAdded",
          interfaceApiName: "Person",
          propertyApiName: NAMESPACED,
        }),
      ).toContain(
        '{ id: "require-lastName", title: "Require lastName", ' +
          'gracePeriod: { type: "afterInstall", days: 30 }, ' +
          'instructions: [{ type: "addRequiredProperty", property: "lastName" }] }',
      );
    });

    it("names the key the author wrote rather than the one the lockfile records", () => {
      const message = describeBreakingChange({
        code: "propertyRemoved",
        interfaceApiName: "Person",
        propertyApiName: NAMESPACED,
      });

      expect(message).toContain('Restore "lastName" to the interface.');
      expect(message).not.toContain(NAMESPACED);
    });

    it("translates the instructions a vanished transition recorded", () => {
      expect(
        describeBreakingChange({
          code: "ambiguousDisappearance",
          interfaceApiName: "Person",
          transitionId: "requireLastName",
          targets: [
            {
              kind: "property",
              apiName: NAMESPACED,
              previous: OPTIONAL_STRING,
              next: undefined,
            },
          ],
          instructions: [{ type: "addRequiredProperty", property: NAMESPACED }],
        }),
      ).toContain('To finalize it, set "lastName" to `required: true`.');
    });

    it("translates both sides of a changed instruction list", () => {
      expect(
        describeBreakingChange({
          code: "instructionsChanged",
          interfaceApiName: "Person",
          transitionId: "requireLastName",
          previousInstructions: [
            {
              type: "addRequiredProperty",
              property: NAMESPACED,
            },
          ],
          nextInstructions: [
            {
              type: "addRequiredProperty",
              property: "email",
            },
          ],
        }),
      ).toContain(
        'from [addRequiredProperty("lastName")] to [addRequiredProperty("email")]',
      );
    });
  });
});

describe("describeWarning", () => {
  const optedOut = describeWarning({
    code: "optedOut",
    interfaceApiName: "com.example.Person",
  });

  it("names the interface that dropped its migrations", () => {
    expect(optedOut).toContain(
      "Interface com.example.Person no longer declares `schemaMigrations`",
    );
  });

  it("says checking ends from the next release rather than this one", () => {
    expect(optedOut).toContain(
      "in-flight migrations are still resolved for this release",
    );
    expect(optedOut).toContain("from the next release on");
  });

  it("tells the author how to undo it", () => {
    expect(optedOut).toContain(
      "Restore the `schemaMigrations` block to keep the interface checked.",
    );
  });

  const requirementRelaxed = describeWarning({
    code: "requirementRelaxed",
    interfaceApiName: "Person",
    propertyApiName: "com.example.lastName",
  });

  const valueTypeRemoved = describeWarning({
    code: "valueTypeRemoved",
    interfaceApiName: "Person",
    propertyApiName: "com.example.ssn",
    previousValueType: { packageNamespace: "com.example", apiName: "Ssn" },
  });

  const interfaceExtensionRemoved = describeWarning({
    code: "interfaceExtensionRemoved",
    interfaceApiName: "Person",
    extendedInterfaceApiName: "com.palantir.Named",
  });

  const nullabilityRelaxed = describeWarning({
    code: "nullabilityRelaxed",
    interfaceApiName: "Person",
    propertyApiName: "com.example.name",
    previousNullability: { noNulls: true, noEmptyCollections: true },
    nextNullability: { noNulls: false, noEmptyCollections: false },
  });

  const primaryKeyConstraintRelaxed = describeWarning({
    code: "primaryKeyConstraintRelaxed",
    interfaceApiName: "Person",
    propertyApiName: "com.example.id",
    previousConstraint: "MUST_BE_PK",
  });

  const actionTypeConstraintRequirementRelaxed = describeWarning({
    code: "actionTypeConstraintRequirementRelaxed",
    interfaceApiName: "Person",
    actionTypeConstraintApiName: "com.example.sendEmail",
  });

  const actionTypeConstraintRemoved = describeWarning({
    code: "actionTypeConstraintRemoved",
    interfaceApiName: "Person",
    actionTypeConstraintApiName: "com.example.sendEmail",
  });

  const linkTypeConstraintRequirementRelaxed = describeWarning({
    code: "linkTypeConstraintRequirementRelaxed",
    interfaceApiName: "Person",
    linkTypeConstraintApiName: "com.example.manager",
  });

  const linkTypeConstraintRemoved = describeWarning({
    code: "linkTypeConstraintRemoved",
    interfaceApiName: "Person",
    linkTypeConstraintApiName: "com.example.manager",
  });

  const parameterRequirementRelaxed = describeWarning({
    code: "parameterRequirementRelaxed",
    interfaceApiName: "Person",
    actionTypeConstraintApiName: "com.example.sendEmail",
    parameterApiName: "subject",
  });

  const parameterNoLongerRequiredOnConcreteAction = describeWarning({
    code: "parameterNoLongerRequiredOnConcreteAction",
    interfaceApiName: "Person",
    actionTypeConstraintApiName: "com.example.sendEmail",
    parameterApiName: "subject",
  });

  it("names the parameter and authored constraint that were relaxed", () => {
    expect(parameterRequirementRelaxed).toContain(
      'parameter "subject" of action type constraint "sendEmail" no longer requires implementation',
    );
    expect(parameterNoLongerRequiredOnConcreteAction).toContain(
      'parameter "subject" of action type constraint "sendEmail" no longer has to be required',
    );
  });

  it("names the authored constraint that no longer requires implementation", () => {
    expect(actionTypeConstraintRequirementRelaxed).toContain(
      'action type constraint "sendEmail" no longer requires implementation',
    );
    expect(actionTypeConstraintRemoved).toContain(
      'action type constraint "sendEmail" was removed',
    );
  });

  it("names the authored link type constraint that is no longer required", () => {
    expect(linkTypeConstraintRequirementRelaxed).toContain(
      'link type constraint "manager" is no longer required',
    );
    expect(linkTypeConstraintRemoved).toContain(
      'link type constraint "manager" was removed',
    );
    expect(linkTypeConstraintRequirementRelaxed).not.toContain(
      "com.example.manager",
    );
    expect(linkTypeConstraintRemoved).not.toContain("com.example.manager");
  });

  it("names the key the author wrote for a relaxed requirement", () => {
    expect(requirementRelaxed).toContain(
      'property "lastName" is no longer required',
    );
    expect(requirementRelaxed).not.toContain("com.example.lastName");
  });

  it("names the value type that was dropped, and the authored key", () => {
    expect(valueTypeRemoved).toContain(
      'property "ssn" no longer references value type com.example/Ssn',
    );
    expect(valueTypeRemoved).not.toContain("com.example.ssn");
  });

  it("names the interface that is no longer extended", () => {
    expect(interfaceExtensionRemoved).toContain(
      'Interface Person no longer extends "com.palantir.Named"',
    );
  });

  it("names both ends of a loosened nullability, and the authored key", () => {
    expect(nullabilityRelaxed).toContain(
      'property "name" relaxed its nullability from no nulls, no empty collections to ' +
        "unconstrained",
    );
    expect(nullabilityRelaxed).not.toContain("com.example.name");
  });

  it("names the primary key constraint that was dropped, and the authored key", () => {
    expect(primaryKeyConstraintRelaxed).toContain(
      'property "id" no longer constrains primary key mapping',
    );
    expect(primaryKeyConstraintRelaxed).toContain("having been `MUST_BE_PK`");
    expect(primaryKeyConstraintRelaxed).not.toContain("com.example.id");
  });

  // A warning is a note, not a demand: every one names who notices the change and then closes by
  // telling the author they need not act on it.
  it.each<{ name: string; message: string; affected: string }>([
    {
      name: "a relaxed requirement",
      message: requirementRelaxed,
      affected: "will start seeing it absent",
    },
    {
      name: "a dropped value type reference",
      message: valueTypeRemoved,
      affected: "will start seeing values it rejected",
    },
    {
      name: "an interface no longer extended",
      message: interfaceExtensionRemoved,
      affected: "will stop seeing them",
    },
    {
      name: "a loosened nullability",
      message: nullabilityRelaxed,
      affected: "values it previously rejected",
    },
    {
      name: "a dropped primary key constraint",
      message: primaryKeyConstraintRelaxed,
      affected: "free to map it either way",
    },
    {
      name: "a constraint no longer required",
      message: actionTypeConstraintRequirementRelaxed,
      affected: "will start finding it missing",
    },
    {
      name: "a removed constraint",
      message: actionTypeConstraintRemoved,
      affected: "will stop finding it",
    },
    {
      name: "a link type constraint no longer required",
      message: linkTypeConstraintRequirementRelaxed,
      affected: "will start finding it missing",
    },
    {
      name: "a removed link type constraint",
      message: linkTypeConstraintRemoved,
      affected: "will stop finding it",
    },
    {
      name: "a parameter no longer required",
      message: parameterRequirementRelaxed,
      affected: "may not reach the action",
    },
    {
      name: "a parameter no longer required on the concrete action",
      message: parameterNoLongerRequiredOnConcreteAction,
      affected: "will start finding it missing",
    },
  ])(
    "says who is affected by $name without demanding a fix",
    ({ message, affected }) => {
      expect(message).toContain(affected);
      expect(message).toContain("Nothing to do if that was intended");
    },
  );
});
