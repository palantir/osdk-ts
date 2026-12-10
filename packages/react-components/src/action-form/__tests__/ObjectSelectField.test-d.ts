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

import type {
  ActionDefinition,
  ActionMetadata,
  ObjectSet,
  ObjectTypeDefinition,
} from "@osdk/api";

import type {
  FormFieldDefinition,
  ObjectSelectFieldProps,
} from "../../public/action-form.js";

const EMPLOYEE_TYPE = {
  type: "object",
  apiName: "Employee",
} satisfies ObjectTypeDefinition;

const employeeObjectSet = {
  $objectSetInternals: { def: EMPLOYEE_TYPE },
} as ObjectSet<typeof EMPLOYEE_TYPE>;

interface AssignManagerAction extends ActionDefinition<unknown> {
  __DefinitionMetadata: {
    signatures: unknown;
    parameters: {
      manager: {
        type: ActionMetadata.DataType.Object<typeof EMPLOYEE_TYPE>;
      };
    };
    type: "action";
    apiName: "AssignManager";
    status: "ACTIVE";
    rid: string;
  };
}

const objectTypeOnly: ObjectSelectFieldProps<typeof EMPLOYEE_TYPE> = {
  objectType: EMPLOYEE_TYPE,
  value: null,
};
objectTypeOnly satisfies ObjectSelectFieldProps<typeof EMPLOYEE_TYPE>;

const objectSetOnly: ObjectSelectFieldProps<typeof EMPLOYEE_TYPE> = {
  objectSet: employeeObjectSet,
  value: null,
};
objectSetOnly satisfies ObjectSelectFieldProps<typeof EMPLOYEE_TYPE>;

// @ts-expect-error objectType and objectSet are mutually exclusive
const bothSources: ObjectSelectFieldProps<typeof EMPLOYEE_TYPE> = {
  objectType: EMPLOYEE_TYPE,
  objectSet: employeeObjectSet,
  value: null,
};
bothSources satisfies ObjectSelectFieldProps<typeof EMPLOYEE_TYPE>;

// @ts-expect-error one source is required
const neitherSource: ObjectSelectFieldProps<typeof EMPLOYEE_TYPE> = {
  value: null,
};
neitherSource satisfies ObjectSelectFieldProps<typeof EMPLOYEE_TYPE>;

const formFieldObjectTypeOnly: FormFieldDefinition<AssignManagerAction> = {
  fieldKey: "manager",
  fieldComponent: "OBJECT_SELECT",
  label: "Manager",
  fieldComponentProps: { objectType: EMPLOYEE_TYPE },
};
formFieldObjectTypeOnly satisfies FormFieldDefinition<AssignManagerAction>;

const formFieldObjectSetOnly: FormFieldDefinition<AssignManagerAction> = {
  fieldKey: "manager",
  fieldComponent: "OBJECT_SELECT",
  label: "Manager",
  fieldComponentProps: { objectSet: employeeObjectSet },
};
formFieldObjectSetOnly satisfies FormFieldDefinition<AssignManagerAction>;

const formFieldBothSources: FormFieldDefinition<AssignManagerAction> = {
  fieldKey: "manager",
  fieldComponent: "OBJECT_SELECT",
  label: "Manager",
  fieldComponentProps: {
    objectType: EMPLOYEE_TYPE,
    // @ts-expect-error objectType and objectSet are mutually exclusive
    objectSet: employeeObjectSet,
  },
};
formFieldBothSources satisfies FormFieldDefinition<AssignManagerAction>;

const formFieldNeitherSource: FormFieldDefinition<AssignManagerAction> = {
  fieldKey: "manager",
  fieldComponent: "OBJECT_SELECT",
  label: "Manager",
  // @ts-expect-error one source is required
  fieldComponentProps: {},
};
formFieldNeitherSource satisfies FormFieldDefinition<AssignManagerAction>;

// search.where

interface SearchableEmployeeObjectSet extends ObjectSet<
  SearchableEmployee,
  SearchableEmployeeObjectSet
> {}

interface SearchableEmployee extends ObjectTypeDefinition {
  apiName: "SearchableEmployee";
  primaryKeyApiName: "employeeId";
  primaryKeyType: "string";
  __DefinitionMetadata?: {
    objectSet: SearchableEmployeeObjectSet;
    props: {
      employeeId: string;
      fullName: string | undefined;
      employeeNumber: number | undefined;
      tags: string[] | undefined;
    };
    linksType: {};
    strictProps: {
      employeeId: string;
      fullName: string | undefined;
      employeeNumber: number | undefined;
      tags: string[] | undefined;
    };
    apiName: "SearchableEmployee";
    description: string;
    displayName: string;
    icon: undefined;
    implements: [];
    interfaceMap: {};
    inverseInterfaceMap: {};
    links: {};
    pluralDisplayName: string;
    primaryKeyApiName: "employeeId";
    primaryKeyType: "string";
    properties: {
      employeeId: { type: "string" };
      fullName: { type: "string" };
      employeeNumber: { type: "double" };
      tags: { type: "string"; multiplicity: true };
    };
    rid: string;
    status: undefined;
    titleProperty: "fullName";
    type: "object";
    visibility: undefined;
  };
}

declare const searchableEmployeeType: SearchableEmployee;
declare const searchableEmployeeObjectSet: SearchableEmployeeObjectSet;

// The where clause is checked against the object type's properties.
const searchWhereStringProperties: ObjectSelectFieldProps<SearchableEmployee> =
  {
    objectType: searchableEmployeeType,
    value: null,
    search: {
      where: (searchText) => ({
        $or: [
          { fullName: { $startsWith: searchText } },
          { employeeId: { $startsWith: searchText } },
        ],
      }),
    },
  };
searchWhereStringProperties satisfies ObjectSelectFieldProps<SearchableEmployee>;

const searchWhereInObjectSet: ObjectSelectFieldProps<SearchableEmployee> = {
  objectSet: searchableEmployeeObjectSet,
  value: null,
  search: {
    where: (searchText) => ({ fullName: { $startsWith: searchText } }),
  },
};
searchWhereInObjectSet satisfies ObjectSelectFieldProps<SearchableEmployee>;

const searchWhereShowsAllOptions: ObjectSelectFieldProps<SearchableEmployee> = {
  objectType: searchableEmployeeType,
  value: null,
  search: { where: () => undefined },
};
searchWhereShowsAllOptions satisfies ObjectSelectFieldProps<SearchableEmployee>;

const searchWhereNumberProperty: ObjectSelectFieldProps<SearchableEmployee> = {
  objectType: searchableEmployeeType,
  value: null,
  search: {
    where: (searchText) => ({
      // @ts-expect-error $startsWith only applies to string properties
      employeeNumber: { $startsWith: searchText },
    }),
  },
};
searchWhereNumberProperty satisfies ObjectSelectFieldProps<SearchableEmployee>;

const searchWhereUnknownProperty: ObjectSelectFieldProps<SearchableEmployee> = {
  objectType: searchableEmployeeType,
  value: null,
  search: {
    // @ts-expect-error the clause only accepts properties of the object type
    where: (searchText) => ({
      notAProperty: { $startsWith: searchText },
    }),
  },
};
searchWhereUnknownProperty satisfies ObjectSelectFieldProps<SearchableEmployee>;

const searchWhereFixedClause: ObjectSelectFieldProps<SearchableEmployee> = {
  objectType: searchableEmployeeType,
  value: null,
  search: {
    // @ts-expect-error where is a function of the search text, not a clause
    where: { fullName: { $startsWith: "Ali" } },
  },
};
searchWhereFixedClause satisfies ObjectSelectFieldProps<SearchableEmployee>;

// Without compile-time property metadata, the $title filter still works.
const searchWhereWithoutMetadata: ObjectSelectFieldProps<typeof EMPLOYEE_TYPE> =
  {
    objectType: EMPLOYEE_TYPE,
    value: null,
    search: {
      where: (searchText) => ({ $title: { $startsWith: searchText } }),
    },
  };
searchWhereWithoutMetadata satisfies ObjectSelectFieldProps<
  typeof EMPLOYEE_TYPE
>;

// The broad props used by BaseForm accept any property name.
const broadSearchWhere: ObjectSelectFieldProps = {
  objectType: EMPLOYEE_TYPE,
  value: null,
  search: {
    where: (searchText) => ({ anyProperty: { $startsWith: searchText } }),
  },
};
broadSearchWhere satisfies ObjectSelectFieldProps;

interface AssignSearchableEmployeeAction extends ActionDefinition<unknown> {
  __DefinitionMetadata: {
    signatures: unknown;
    parameters: {
      employee: {
        type: ActionMetadata.DataType.Object<SearchableEmployee>;
      };
    };
    type: "action";
    apiName: "AssignSearchableEmployee";
    status: "ACTIVE";
    rid: string;
  };
}

const formFieldSearchWhere: FormFieldDefinition<AssignSearchableEmployeeAction> =
  {
    fieldKey: "employee",
    fieldComponent: "OBJECT_SELECT",
    label: "Employee",
    fieldComponentProps: {
      objectType: searchableEmployeeType,
      search: {
        where: (searchText) => ({ fullName: { $startsWith: searchText } }),
      },
    },
  };
formFieldSearchWhere satisfies FormFieldDefinition<AssignSearchableEmployeeAction>;

const formFieldSearchWhereNumberProperty: FormFieldDefinition<AssignSearchableEmployeeAction> =
  {
    fieldKey: "employee",
    fieldComponent: "OBJECT_SELECT",
    label: "Employee",
    fieldComponentProps: {
      objectType: searchableEmployeeType,
      search: {
        where: (searchText) => ({
          // @ts-expect-error $startsWith only applies to string properties
          employeeNumber: { $startsWith: searchText },
        }),
      },
    },
  };
formFieldSearchWhereNumberProperty satisfies FormFieldDefinition<AssignSearchableEmployeeAction>;
