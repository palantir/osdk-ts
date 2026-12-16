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

import {
  defineCreateInterfaceObjectAction,
  defineCreateObjectAction,
  defineInterface,
  defineInterfaceActionTypeConstraint,
  defineLink,
  defineModifyObjectAction,
  defineObject,
  defineSharedPropertyType,
  defineValueType,
  getImportedTypes,
  getOntologyDefinition,
  importOntologyEntity,
  initializeOntologyState,
  type ObjectType,
  OntologyEntityTypeEnum,
} from "@osdk/maker";
import { describe, expect, it } from "vitest";

import { OntologyRidGeneratorImpl } from "../../util/generateRid.js";
import { convertOntologyDefinition } from "./convertOntologyDefinition.js";

function exportOntology(define: () => void) {
  initializeOntologyState("com.example.");
  define();
  const ridGenerator = new OntologyRidGeneratorImpl(getImportedTypes());
  const ir = convertOntologyDefinition(getOntologyDefinition(), ridGenerator);
  return { ontology: ir.ontology, ridGenerator };
}

function linkSide(apiName: string) {
  return {
    apiName,
    displayName: apiName,
    pluralDisplayName: `${apiName}s`,
    visibility: "NORMAL" as const,
  };
}

describe("stable entity IDs", () => {
  it("preserves object and property RIDs, IDs, and knownIdentifiers across apiName renames", () => {
    const before = exportOntology(() => {
      defineObject({
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "employeeId",
        titlePropertyApiName: "fullName",
        properties: {
          employeeId: { type: "string" },
          fullName: { type: "string" },
        },
      });
    });

    const after = exportOntology(() => {
      defineObject({
        id: "com.example.Employee",
        apiName: "StaffMember",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "staffId",
        titlePropertyApiName: "displayNameProp",
        properties: {
          staffId: { id: "employeeId", type: "string" },
          displayNameProp: { id: "fullName", type: "string" },
        },
      });
    });

    const [beforeObj] = Object.values(before.ontology.objectTypes);
    const [afterObj] = Object.values(after.ontology.objectTypes);

    expect(afterObj.objectType.apiName).toBe("com.example.StaffMember");
    expect(afterObj.objectType.rid).toBe(beforeObj.objectType.rid);
    expect(afterObj.objectType.id).toBe(beforeObj.objectType.id);
    expect(afterObj.objectType.primaryKeys).toEqual(
      beforeObj.objectType.primaryKeys,
    );
    expect(afterObj.objectType.titlePropertyTypeRid).toBe(
      beforeObj.objectType.titlePropertyTypeRid,
    );
    expect(Object.keys(afterObj.objectType.propertyTypes)).toEqual(
      Object.keys(beforeObj.objectType.propertyTypes),
    );
    expect(after.ontology.knownIdentifiers.objectTypeIds).toEqual(
      before.ontology.knownIdentifiers.objectTypeIds,
    );
    expect(after.ontology.knownIdentifiers.propertyTypeIds).toEqual(
      before.ontology.knownIdentifiers.propertyTypeIds,
    );

    // Every datasource propertyMapping key must exist in propertyTypes
    const ds = afterObj.datasources[0].datasource;
    expect(ds.type).toBe("datasetV2");
    if (ds.type === "datasetV2") {
      expect(Object.keys(ds.datasetV2.propertyMapping).sort()).toEqual(
        Object.keys(afterObj.objectType.propertyTypes).sort(),
      );
    }
  });

  it("preserves interface, interface-property, and SPT RIDs without leaking id onto wire interfaces", () => {
    const before = exportOntology(() => {
      const email = defineSharedPropertyType({
        apiName: "email",
        type: "string",
      });
      defineInterface({
        apiName: "Contact",
        properties: { email, phone: { type: "string" } },
      });
    });

    const after = exportOntology(() => {
      const email = defineSharedPropertyType({
        id: "com.example.email",
        apiName: "contactEmail",
        type: "string",
      });
      defineInterface({
        id: "com.example.Contact",
        apiName: "PersonContact",
        properties: {
          contactEmail: email,
          phoneNumber: { id: "phone", type: "string" },
        },
      });
    });

    expect(Object.keys(after.ontology.sharedPropertyTypes)).toEqual(
      Object.keys(before.ontology.sharedPropertyTypes),
    );
    expect(Object.keys(after.ontology.interfaceTypes)).toEqual(
      Object.keys(before.ontology.interfaceTypes),
    );
    const [beforeIface] = Object.values(before.ontology.interfaceTypes);
    const [afterIface] = Object.values(after.ontology.interfaceTypes);
    expect(Object.keys(afterIface.interfaceType.propertiesV3)).toEqual(
      Object.keys(beforeIface.interfaceType.propertiesV3),
    );
    expect("id" in afterIface.interfaceType).toBe(false);
  });

  it("preserves link RIDs, IDs, and endpoint property RIDs across renames", () => {
    const before = exportOntology(() => {
      const dept = defineObject({
        apiName: "Department",
        displayName: "Department",
        pluralDisplayName: "Departments",
        primaryKeyPropertyApiName: "deptId",
        titlePropertyApiName: "deptId",
        properties: { deptId: { type: "string" } },
      });
      const employee = defineObject({
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "employeeId",
        titlePropertyApiName: "employeeId",
        properties: {
          employeeId: { type: "string" },
          deptFk: { type: "string" },
        },
      });
      defineLink({
        apiName: "deptToEmployees",
        one: { object: dept, metadata: linkSide("department") },
        toMany: { object: employee, metadata: linkSide("employees") },
        manyForeignKeyProperty: "deptFk",
      });
    });

    const after = exportOntology(() => {
      const dept = defineObject({
        id: "com.example.Department",
        apiName: "OrgUnit",
        displayName: "Department",
        pluralDisplayName: "Departments",
        primaryKeyPropertyApiName: "orgUnitId",
        titlePropertyApiName: "orgUnitId",
        properties: { orgUnitId: { id: "deptId", type: "string" } },
      });
      const employee = defineObject({
        id: "com.example.Employee",
        apiName: "StaffMember",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "staffId",
        titlePropertyApiName: "staffId",
        properties: {
          staffId: { id: "employeeId", type: "string" },
          orgUnitFk: { id: "deptFk", type: "string" },
        },
      });
      defineLink({
        id: "deptToEmployees",
        apiName: "orgUnitToStaff",
        one: { object: dept, metadata: linkSide("department") },
        toMany: { object: employee, metadata: linkSide("employees") },
        manyForeignKeyProperty: "orgUnitFk",
      });
    });

    const [beforeLink] = Object.values(before.ontology.linkTypes);
    const [afterLink] = Object.values(after.ontology.linkTypes);
    expect(afterLink.linkType.rid).toBe(beforeLink.linkType.rid);
    expect(afterLink.linkType.id).toBe(beforeLink.linkType.id);
    expect(afterLink.linkType.definition).toEqual(
      beforeLink.linkType.definition,
    );
  });

  it("preserves action RIDs, objectTypeId references, propertyValues keys, and prefills across renames", () => {
    const before = exportOntology(() => {
      const employee = defineObject({
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "employeeId",
        titlePropertyApiName: "fullName",
        properties: {
          employeeId: { type: "string" },
          fullName: { type: "string" },
          address: {
            type: { type: "struct", structDefinition: { city: "string" } },
          },
        },
      });
      defineCreateObjectAction({
        apiName: "create-employee",
        objectType: employee,
      });
      defineModifyObjectAction({
        apiName: "modify-employee",
        objectType: employee,
      });
    });

    const after = exportOntology(() => {
      const employee = defineObject({
        id: "com.example.Employee",
        apiName: "StaffMember",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "staffId",
        titlePropertyApiName: "displayNameProp",
        properties: {
          staffId: { id: "employeeId", type: "string" },
          displayNameProp: { id: "fullName", type: "string" },
          homeAddress: {
            id: "address",
            type: { type: "struct", structDefinition: { city: "string" } },
          },
        },
      });
      defineCreateObjectAction({
        id: "com.example.create-employee",
        apiName: "create-staff",
        objectType: employee,
      });
      defineModifyObjectAction({
        id: "com.example.modify-employee",
        apiName: "modify-staff",
        objectType: employee,
      });
    });

    expect(Object.keys(after.ontology.actionTypes)).toEqual(
      Object.keys(before.ontology.actionTypes),
    );
    const [beforeCreate, beforeModify] = Object.values(
      before.ontology.actionTypes,
    );
    const [afterCreate, afterModify] = Object.values(
      after.ontology.actionTypes,
    );
    expect(afterCreate.actionType.metadata.entities).toEqual(
      beforeCreate.actionType.metadata.entities,
    );
    expect(
      afterModify.actionType.metadata.parameters.objectToModifyParameter.type,
    ).toEqual(
      beforeModify.actionType.metadata.parameters.objectToModifyParameter.type,
    );

    // Create/modify action rules key propertyValues and structFieldValues by property.id
    const afterAddRule = afterCreate.actionType.actionTypeLogic.logic.rules[0];
    expect(afterAddRule.type).toBe("addObjectRule");
    if (afterAddRule.type === "addObjectRule") {
      expect(Object.keys(afterAddRule.addObjectRule.propertyValues)).toEqual([
        "employeeId",
        "fullName",
      ]);
      expect(Object.keys(afterAddRule.addObjectRule.structFieldValues)).toEqual(
        ["address"],
      );
    }

    const beforeModifyRule =
      beforeModify.actionType.actionTypeLogic.logic.rules[0];
    const afterModifyRule =
      afterModify.actionType.actionTypeLogic.logic.rules[0];
    if (
      beforeModifyRule.type === "modifyObjectRule" &&
      afterModifyRule.type === "modifyObjectRule"
    ) {
      expect(
        Object.keys(afterModifyRule.modifyObjectRule.propertyValues),
      ).toEqual(["fullName"]);
      expect(
        Object.keys(afterModifyRule.modifyObjectRule.structFieldValues.address),
      ).toEqual(
        Object.keys(
          beforeModifyRule.modifyObjectRule.structFieldValues.address,
        ),
      );
    }

    // Modify action prefills reference property.id and preserve structFieldRid
    const afterPrefill =
      afterModify.actionType.actionTypeLogic.validation.parameterValidations
        .displayNameProp.defaultValidation.display.prefill;
    expect(afterPrefill).toEqual({
      type: "objectParameterPropertyValue",
      objectParameterPropertyValue: {
        parameterId: "objectToModifyParameter",
        propertyTypeId: "fullName",
      },
    });
    expect(
      afterModify.actionType.actionTypeLogic.validation.parameterValidations
        .homeAddress.structFieldValidations.city.defaultValidation.display
        .prefill,
    ).toEqual(
      beforeModify.actionType.actionTypeLogic.validation.parameterValidations
        .address.structFieldValidations.city.defaultValidation.display.prefill,
    );

    // Struct field RIDs on the object property and knownIdentifiers stay stable
    expect(after.ontology.knownIdentifiers.structFieldRidsToApiNames).toEqual(
      before.ontology.knownIdentifiers.structFieldRidsToApiNames,
    );
  });

  it("does not collide when a renamed entity or property's old apiName is reused", () => {
    const { ontology } = exportOntology(() => {
      defineObject({
        id: "com.example.Employee",
        apiName: "StaffMember",
        displayName: "Staff Member",
        pluralDisplayName: "Staff Members",
        primaryKeyPropertyApiName: "staffId",
        titlePropertyApiName: "fullName",
        properties: {
          staffId: { type: "string" },
          fullName: { id: "name", type: "string" },
          name: { id: "name2", type: "string" },
        },
      });
      defineObject({
        id: "com.example.EmployeeV2",
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    expect(Object.keys(ontology.objectTypes)).toHaveLength(2);
    const staff = Object.values(ontology.objectTypes).find(
      (o) => o.objectType.apiName === "com.example.StaffMember",
    )?.objectType;
    expect(Object.keys(staff?.propertyTypes ?? {})).toHaveLength(3);
    expect(
      Object.values(staff?.propertyTypes ?? {})
        .map((p) => p.id)
        .sort(),
    ).toEqual(["name", "name2", "staffId"]);
  });

  it("normalizes pre-existing imported entities that omit id at runtime", () => {
    const { ontology } = exportOntology(() => {
      // Simulate an older generated package without runtime `id` fields.
      const legacyImported = {
        __type: OntologyEntityTypeEnum.OBJECT_TYPE,
        apiName: "com.legacy.Item",
        displayName: "Item",
        pluralDisplayName: "Items",
        primaryKeyPropertyApiName: "itemId",
        titlePropertyApiName: "itemId",
        properties: [
          { apiName: "itemId", displayName: "Item ID", type: "string" },
        ],
      } as unknown as ObjectType;
      importOntologyEntity(legacyImported);

      defineObject({
        apiName: "LocalItem",
        displayName: "Local Item",
        pluralDisplayName: "Local Items",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: { id: { type: "string" } },
      });
    });

    expect(Object.keys(ontology.objectTypes)).toHaveLength(1);
    expect(
      ontology.knownIdentifiers.objectTypeIds["com-legacy-item"],
    ).toBeDefined();
  });

  it("rejects duplicate entity and property IDs at define time", () => {
    initializeOntologyState("com.example.");
    defineObject({
      id: "com.example.Employee",
      apiName: "StaffMember",
      displayName: "Staff Member",
      pluralDisplayName: "Staff Members",
      primaryKeyPropertyApiName: "id",
      titlePropertyApiName: "id",
      properties: { id: { type: "string" } },
    });
    expect(() =>
      defineObject({
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: { id: { type: "string" } },
      }),
    ).toThrow(/already defined/u);

    expect(() =>
      defineObject({
        apiName: "DuplicateProp",
        displayName: "Duplicate Prop",
        pluralDisplayName: "Duplicate Props",
        primaryKeyPropertyApiName: "a",
        titlePropertyApiName: "a",
        properties: {
          a: { id: "sameId", type: "string" },
          b: { id: "sameId", type: "string" },
        },
      }),
    ).toThrow(/Duplicate property id "sameId"/u);
  });

  it("preserves value type RID and versionId across apiName renames", () => {
    const before = exportOntology(() => {
      defineValueType({
        apiName: "EmployeeCode",
        displayName: "Employee Code",
        type: { type: "string", constraints: [] },
        version: "1.0.0",
      });
    });

    const after = exportOntology(() => {
      defineValueType({
        id: "EmployeeCode",
        apiName: "StaffCode",
        displayName: "Employee Code",
        type: { type: "string", constraints: [] },
        version: "1.0.0",
      });
    });

    expect(
      after.ridGenerator.generateRidForValueType(
        after.ridGenerator.resolveValueTypeId("StaffCode"),
        "1.0.0",
      ),
    ).toEqual(
      before.ridGenerator.generateRidForValueType(
        before.ridGenerator.resolveValueTypeId("EmployeeCode"),
        "1.0.0",
      ),
    );
  });

  it("preserves interface implementation, interface create action, and constraint implementation RIDs across renames", () => {
    const before = exportOntology(() => {
      const email = defineSharedPropertyType({
        apiName: "email",
        type: "string",
      });
      const contact = defineInterface({
        apiName: "Contact",
        properties: { email, phone: { type: "string" } },
      });
      defineInterfaceActionTypeConstraint({
        interfaceType: contact,
        apiName: "updateContact",
        displayName: "Update Contact",
        description: "Update",
        requireImplementation: false,
        parameters: [
          {
            apiName: "target",
            displayName: "Target",
            type: { type: "string", string: {} },
            requireImplementation: false,
          },
        ],
      });
      const person = defineObject({
        apiName: "Person",
        displayName: "Person",
        pluralDisplayName: "People",
        primaryKeyPropertyApiName: "id",
        titlePropertyApiName: "id",
        properties: {
          id: { type: "string" },
          emailProp: { type: "string", sharedPropertyType: email },
          phoneProp: { type: "string" },
        },
        implementsInterfaces: [
          {
            implements: contact,
            propertyMapping: [
              { interfaceProperty: "email", mapsTo: "emailProp" },
              { interfaceProperty: "phone", mapsTo: "phoneProp" },
            ],
            actionTypeImplementations: {
              updateContact: {
                actionTypeApiName: "com.example.update-person",
                parameterMapping: { target: "id" },
              },
            },
          },
        ],
      });
      defineCreateObjectAction({
        apiName: "update-person",
        objectType: person,
      });
      defineCreateInterfaceObjectAction({
        apiName: "create-contact",
        interfaceType: contact,
      });
    });

    const after = exportOntology(() => {
      const email = defineSharedPropertyType({
        id: "com.example.email",
        apiName: "contactEmail",
        type: "string",
      });
      const contact = defineInterface({
        id: "com.example.Contact",
        apiName: "PersonContact",
        properties: {
          contactEmail: email,
          phoneNumber: { id: "phone", type: "string" },
        },
      });
      defineInterfaceActionTypeConstraint({
        interfaceType: contact,
        apiName: "updateContact",
        displayName: "Update Contact",
        description: "Update",
        requireImplementation: false,
        parameters: [
          {
            apiName: "target",
            displayName: "Target",
            type: { type: "string", string: {} },
            requireImplementation: false,
          },
        ],
      });
      const person = defineObject({
        id: "com.example.Person",
        apiName: "Individual",
        displayName: "Person",
        pluralDisplayName: "People",
        primaryKeyPropertyApiName: "personId",
        titlePropertyApiName: "personId",
        properties: {
          personId: { id: "id", type: "string" },
          emailAddress: {
            id: "emailProp",
            type: "string",
            sharedPropertyType: email,
          },
          mobile: { id: "phoneProp", type: "string" },
        },
        implementsInterfaces: [
          {
            implements: contact,
            propertyMapping: [
              { interfaceProperty: "contactEmail", mapsTo: "emailAddress" },
              { interfaceProperty: "phoneNumber", mapsTo: "mobile" },
            ],
            actionTypeImplementations: {
              updateContact: {
                actionTypeApiName: "com.example.update-individual",
                parameterMapping: { target: "personId" },
              },
            },
          },
        ],
      });
      defineCreateObjectAction({
        id: "com.example.update-person",
        apiName: "update-individual",
        objectType: person,
      });
      defineCreateInterfaceObjectAction({
        id: "com.example.create-contact",
        apiName: "create-person-contact",
        interfaceType: contact,
      });
    });

    const [beforeObj] = Object.values(before.ontology.objectTypes);
    const [afterObj] = Object.values(after.ontology.objectTypes);
    expect(afterObj.objectType.implementsInterfaces).toEqual(
      beforeObj.objectType.implementsInterfaces,
    );
    expect(afterObj.objectType.implementsInterfaces2[0].interfaceTypeRid).toBe(
      beforeObj.objectType.implementsInterfaces2[0].interfaceTypeRid,
    );
    expect(afterObj.objectType.implementsInterfaces2[0].propertiesV2).toEqual(
      beforeObj.objectType.implementsInterfaces2[0].propertiesV2,
    );
    expect(
      Object.keys(afterObj.objectType.implementsInterfaces2[0].actionTypes),
    ).toEqual(
      Object.keys(beforeObj.objectType.implementsInterfaces2[0].actionTypes),
    );
    const [afterImplAction] = Object.values(
      afterObj.objectType.implementsInterfaces2[0].actionTypes,
    );
    const [beforeImplAction] = Object.values(
      beforeObj.objectType.implementsInterfaces2[0].actionTypes,
    );
    expect(afterImplAction.actionTypeRid).toBe(beforeImplAction.actionTypeRid);

    // Interface create action rule references the same interface, SPT, and IDP RIDs
    const beforeCreateIface = Object.values(before.ontology.actionTypes)[1];
    const afterCreateIface = Object.values(after.ontology.actionTypes)[1];
    const beforeRule =
      beforeCreateIface.actionType.actionTypeLogic.logic.rules[0];
    const afterRule =
      afterCreateIface.actionType.actionTypeLogic.logic.rules[0];
    if (
      beforeRule.type === "addInterfaceRule" &&
      afterRule.type === "addInterfaceRule"
    ) {
      expect(afterRule.addInterfaceRule.interfaceTypeRid).toBe(
        beforeRule.addInterfaceRule.interfaceTypeRid,
      );
      expect(
        Object.keys(afterRule.addInterfaceRule.interfacePropertyValues).sort(),
      ).toEqual(
        Object.keys(beforeRule.addInterfaceRule.interfacePropertyValues).sort(),
      );
      expect(
        Object.keys(afterRule.addInterfaceRule.sharedPropertyValues).sort(),
      ).toEqual(
        Object.keys(beforeRule.addInterfaceRule.sharedPropertyValues).sort(),
      );
    }
  });

  it("uses explicit custom IDs on object, property, and link block data", () => {
    const { ontology } = exportOntology(() => {
      const dept = defineObject({
        id: "corp-dept",
        apiName: "Department",
        displayName: "Department",
        pluralDisplayName: "Departments",
        primaryKeyPropertyApiName: "deptId",
        titlePropertyApiName: "deptId",
        properties: { deptId: { id: "dept-pk", type: "string" } },
      });
      const employee = defineObject({
        id: "corp-employee",
        apiName: "Employee",
        displayName: "Employee",
        pluralDisplayName: "Employees",
        primaryKeyPropertyApiName: "employeeId",
        titlePropertyApiName: "employeeId",
        properties: {
          employeeId: { id: "employee-id", type: "string" },
          deptFk: { id: "dept-fk", type: "string" },
        },
      });
      defineLink({
        id: "corp-dept-employees",
        apiName: "deptEmployees",
        one: { object: dept, metadata: linkSide("department") },
        toMany: { object: employee, metadata: linkSide("employees") },
        manyForeignKeyProperty: "deptFk",
      });
    });

    const exportedEmployee = Object.values(ontology.objectTypes).find(
      (o) => o.objectType.apiName === "com.example.Employee",
    )?.objectType;
    expect(exportedEmployee?.id).toBe("corp-employee");
    expect(
      Object.values(exportedEmployee?.propertyTypes ?? {}).map((p) => p.id),
    ).toEqual(["employee-id", "dept-fk"]);
    expect(Object.values(ontology.linkTypes)[0].linkType.id).toBe(
      "corp-dept-employees",
    );
  });
});
