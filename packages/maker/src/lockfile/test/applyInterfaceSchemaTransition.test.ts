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

import type { PropertyEdit } from "../applyInterfaceSchemaTransition.js";
import {
  applyPropertyEdit,
  applyTransition,
  reproduces,
} from "../applyInterfaceSchemaTransition.js";
import type {
  LockedInterfaceSchema,
  LockedProperty,
  LockedTransition,
} from "../OntologySchemaLockfile.js";

const requireLastName: LockedTransition = {
  id: "requireLastName",
  gracePeriod: { type: "afterInstall", days: 30 },
  instructions: [{ type: "addRequiredProperty", property: "lastName" }],
};

const previousSchema: LockedInterfaceSchema = {
  properties: {
    firstName: { type: "string", required: true },
    lastName: { type: "string", required: false },
  },
};

function sourceSchema(lastName: { required: boolean }): LockedInterfaceSchema {
  return {
    properties: {
      firstName: { type: "string", required: true },
      lastName: { type: "string", required: lastName.required },
    },
  };
}

describe("applyTransition", () => {
  it("reports the properties it changed", () => {
    expect(
      applyTransition(requireLastName, previousSchema, "strict")?.touched,
    ).toStrictEqual([{ kind: "property", apiName: "lastName" }]);
  });

  it("is inapplicable to a schema missing the target property", () => {
    const schema: LockedInterfaceSchema = {
      properties: { firstName: { type: "string", required: true } },
    };
    expect(applyTransition(requireLastName, schema, "strict")).toBeUndefined();
    expect(applyTransition(requireLastName, schema, "lenient")).toBeUndefined();
  });

  it("does not mutate the schema it is given", () => {
    applyTransition(requireLastName, previousSchema, "strict");
    expect(previousSchema.properties.lastName.required).toBe(false);
  });

  it("preserves the link type constraints the schema records", () => {
    const links = { "com.example.manager": { required: false } };
    expect(
      applyTransition(requireLastName, { ...previousSchema, links }, "strict")
        ?.schema,
    ).toStrictEqual({ ...sourceSchema({ required: true }), links });
  });

  it("rejects an unrecognized instruction type", () => {
    const bogus = {
      ...requireLastName,
      instructions: [{ type: "renameProperty", property: "lastName" }],
    } as unknown as LockedTransition;
    expect(() => applyTransition(bogus, previousSchema, "strict")).toThrowError(
      /Unknown schema migration instruction type: renameProperty/u,
    );
  });

  describe("addRequiredProperty", () => {
    it("leaves the target property optional when applied leniently", () => {
      expect(
        applyTransition(requireLastName, previousSchema, "lenient")?.schema,
      ).toStrictEqual(previousSchema);
    });

    it("makes the target property required when applied strictly", () => {
      expect(
        applyTransition(requireLastName, previousSchema, "strict")?.schema,
      ).toStrictEqual(sourceSchema({ required: true }));
    });
  });

  describe("addRequiredLinkTypeConstraint", () => {
    const requireManager: LockedTransition = {
      id: "requireManager",
      gracePeriod: { type: "afterInstall", days: 30 },
      instructions: [
        {
          type: "addRequiredLinkTypeConstraint",
          linkTypeConstraint: "com.example.manager",
        },
      ],
    };

    function withManager(required: boolean): LockedInterfaceSchema {
      return {
        ...previousSchema,
        links: {
          "com.example.employer": { required: true },
          "com.example.manager": { required },
        },
      };
    }

    it("leaves the target link optional when applied leniently", () => {
      expect(
        applyTransition(requireManager, withManager(false), "lenient"),
      ).toStrictEqual({
        schema: withManager(false),
        touched: [
          { kind: "linkTypeConstraint", apiName: "com.example.manager" },
        ],
      });
    });

    it("requires the target link when applied strictly", () => {
      expect(
        applyTransition(requireManager, withManager(false), "strict")?.schema,
      ).toStrictEqual(withManager(true));
    });

    it("is inapplicable to a schema missing the target link", () => {
      expect(
        applyTransition(requireManager, previousSchema, "strict"),
      ).toBeUndefined();
      expect(
        applyTransition(requireManager, previousSchema, "lenient"),
      ).toBeUndefined();
    });

    it("reproduces only the mode matching whether the link is required", () => {
      const strict = applyTransition(
        requireManager,
        withManager(false),
        "strict",
      );
      const lenient = applyTransition(
        requireManager,
        withManager(false),
        "lenient",
      );

      expect(reproduces(strict, withManager(true))).toBe(true);
      expect(reproduces(strict, withManager(false))).toBe(false);
      expect(reproduces(lenient, withManager(false))).toBe(true);
      expect(reproduces(lenient, withManager(true))).toBe(false);
    });
  });

  describe("addRequiredActionTypeConstraint", () => {
    const requireSendEmail: LockedTransition = {
      id: "requireSendEmail",
      gracePeriod: { type: "afterInstall", days: 30 },
      instructions: [
        {
          type: "addRequiredActionTypeConstraint",
          actionTypeConstraint: "com.example.sendEmail",
        },
      ],
    };

    function withSendEmail(
      requireImplementation: boolean,
    ): LockedInterfaceSchema {
      return {
        ...previousSchema,
        actionTypeConstraints: {
          "com.example.archive": { requireImplementation: true },
          "com.example.sendEmail": { requireImplementation },
        },
      };
    }

    it("leaves the target constraint optional when applied leniently", () => {
      expect(
        applyTransition(requireSendEmail, withSendEmail(false), "lenient"),
      ).toStrictEqual({
        schema: withSendEmail(false),
        touched: [
          { kind: "actionTypeConstraint", apiName: "com.example.sendEmail" },
        ],
      });
    });

    it("requires the target constraint when applied strictly", () => {
      expect(
        applyTransition(requireSendEmail, withSendEmail(false), "strict")
          ?.schema,
      ).toStrictEqual(withSendEmail(true));
    });

    it("is inapplicable to a schema missing the target constraint", () => {
      expect(
        applyTransition(requireSendEmail, previousSchema, "strict"),
      ).toBeUndefined();
      expect(
        applyTransition(requireSendEmail, previousSchema, "lenient"),
      ).toBeUndefined();
    });

    it("reproduces only the mode matching whether the constraint is required", () => {
      const strict = applyTransition(
        requireSendEmail,
        withSendEmail(false),
        "strict",
      );
      const lenient = applyTransition(
        requireSendEmail,
        withSendEmail(false),
        "lenient",
      );

      expect(reproduces(strict, withSendEmail(true))).toBe(true);
      expect(reproduces(strict, withSendEmail(false))).toBe(false);
      expect(reproduces(lenient, withSendEmail(false))).toBe(true);
      expect(reproduces(lenient, withSendEmail(true))).toBe(false);
    });

    it("ignores the target constraint's parameters when reproducing", () => {
      const strict = applyTransition(
        requireSendEmail,
        withSendEmail(false),
        "strict",
      );
      const required = withSendEmail(true);
      expect(
        reproduces(strict, {
          ...required,
          actionTypeConstraints: {
            ...required.actionTypeConstraints,
            "com.example.sendEmail": {
              requireImplementation: true,
              parameters: { subject: { requireImplementation: true } },
            },
          },
        }),
      ).toBe(true);
    });
  });

  describe("replace", () => {
    const replace: LockedTransition = {
      id: "replace",
      gracePeriod: { type: "afterInstall", days: 30 },
      instructions: [
        {
          type: "replace",
          replacement: {
            interfaceType: "com.example.PersonV2",
            propertyMappings: { lastName: "surname" },
          },
        },
      ],
    };

    it.each(["lenient", "strict"] as const)(
      "leaves the interface's schema untouched when applied %sly",
      (mode) => {
        expect(applyTransition(replace, previousSchema, mode)).toStrictEqual({
          schema: previousSchema,
          touched: [],
        });
      },
    );
  });
});

describe("reproduces", () => {
  it("reproduces a schema that matches every property it asserted", () => {
    const applied = applyTransition(requireLastName, previousSchema, "strict");
    expect(reproduces(applied, sourceSchema({ required: true }))).toBe(true);
  });

  it("does not reproduce a schema that differs on an asserted property", () => {
    const applied = applyTransition(requireLastName, previousSchema, "strict");
    expect(reproduces(applied, sourceSchema({ required: false }))).toBe(false);
  });

  it("ignores properties the application said nothing about", () => {
    const applied = applyTransition(requireLastName, previousSchema, "strict");
    expect(
      reproduces(applied, {
        properties: {
          firstName: { type: "integer", required: false },
          lastName: { type: "string", required: true },
        },
      }),
    ).toBe(true);
  });

  it("does not reproduce anything when the transition was inapplicable", () => {
    expect(reproduces(undefined, previousSchema)).toBe(false);
  });

  it("does not reproduce anything when the application asserted nothing", () => {
    const applied = applyTransition(
      { ...requireLastName, instructions: [] },
      previousSchema,
      "strict",
    );
    expect(applied?.touched).toStrictEqual([]);
    expect(reproduces(applied, previousSchema)).toBe(false);
  });
});

describe("applyPropertyEdit", () => {
  const lastName: LockedProperty = { type: "string", required: false };

  function edit(
    properties: Record<string, LockedProperty>,
    op: PropertyEdit,
  ): Record<string, LockedProperty> | "inapplicable" {
    return applyPropertyEdit(properties, "lastName", op)
      ? properties
      : "inapplicable";
  }

  describe("patch", () => {
    it("adjusts only the attributes it names", () => {
      expect(edit({ lastName }, { op: "patch", required: true })).toStrictEqual(
        { lastName: { type: "string", required: true } },
      );
    });

    it("asserts the property is still there when it names no attribute", () => {
      expect(edit({ lastName }, { op: "patch" })).toStrictEqual({ lastName });
      expect(edit({}, { op: "patch" })).toBe("inapplicable");
    });

    it("cannot patch a property the schema does not record", () => {
      expect(edit({}, { op: "patch", required: true })).toBe("inapplicable");
    });
  });

  describe("add", () => {
    it("introduces a property the schema does not record", () => {
      expect(edit({}, { op: "add", property: lastName })).toStrictEqual({
        lastName,
      });
    });

    it("cannot add a property the schema already records", () => {
      expect(edit({ lastName }, { op: "add", property: lastName })).toBe(
        "inapplicable",
      );
    });
  });

  describe("remove", () => {
    it("retires a property the schema records", () => {
      expect(edit({ lastName }, { op: "remove" })).toStrictEqual({});
    });

    it("cannot remove a property the schema does not record", () => {
      expect(edit({}, { op: "remove" })).toBe("inapplicable");
    });
  });

  describe("api names that collide with Object.prototype", () => {
    it.each(["constructor", "toString", "valueOf", "hasOwnProperty"])(
      "treats an unrecorded %s as absent",
      (propertyApiName) => {
        const properties: Record<string, LockedProperty> = {};

        expect(
          applyPropertyEdit(properties, propertyApiName, {
            op: "patch",
            required: true,
          }),
        ).toBe(false);
        expect(
          applyPropertyEdit(properties, propertyApiName, { op: "remove" }),
        ).toBe(false);

        expect(
          applyPropertyEdit(properties, propertyApiName, {
            op: "add",
            property: lastName,
          }),
        ).toBe(true);
        expect(Object.hasOwn(properties, propertyApiName)).toBe(true);
        expect(properties[propertyApiName]).toStrictEqual(lastName);
      },
    );

    it("still records one it has already added", () => {
      const properties: Record<string, LockedProperty> = {};
      applyPropertyEdit(properties, "toString", {
        op: "add",
        property: lastName,
      });

      expect(
        applyPropertyEdit(properties, "toString", {
          op: "add",
          property: lastName,
        }),
      ).toBe(false);
      expect(applyPropertyEdit(properties, "toString", { op: "remove" })).toBe(
        true,
      );
      expect(Object.hasOwn(properties, "toString")).toBe(false);
    });
  });
});
