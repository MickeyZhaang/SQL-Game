import type { CaseId } from "./types";

export type GeneratedValue = string | number | null;

export type ColumnSpec =
  | {
      name: string;
      label: string;
      kind: "label";
      prefixes: readonly string[];
      suffixes?: readonly string[];
    }
  | {
      name: string;
      label: string;
      kind: "category";
      values: readonly string[];
    }
  | {
      name: string;
      label: string;
      kind: "measure";
      minimum: number;
      maximum: number;
    }
  | {
      name: string;
      label: string;
      kind: "date";
      months: number;
    };

export type TableSpec = {
  name: string;
  singular: string;
  plural: string;
  rowRange: readonly [number, number];
  displayColumn: string;
  columns: readonly ColumnSpec[];
};

export type RelationshipSpec = {
  childTable: string;
  childColumn: string;
  parentTable: string;
  parentColumn: "id";
  coverage: number;
};

export type DomainSpec = {
  id: CaseId;
  name: string;
  summary: string;
  story: string;
  tables: readonly TableSpec[];
  relationships: readonly RelationshipSpec[];
};

const regions = ["North", "East", "South", "West"];
const organizationPrefixes = [
  "Aster",
  "Cedar",
  "Harbor",
  "Juniper",
  "Summit",
  "Morrow",
];
const organizationSuffixes = ["Group", "Point", "Works", "Labs", "One"];
const people = ["Avery", "Mina", "Theo", "Jules", "Rae", "Noor"];
const surnames = ["Chen", "Morgan", "Singh", "Hayes", "Park", "Diaz"];

function label(
  name: string,
  valueLabel: string,
  prefixes: readonly string[],
  suffixes?: readonly string[],
): ColumnSpec {
  return { name, label: valueLabel, kind: "label", prefixes, suffixes };
}

function category(
  name: string,
  valueLabel: string,
  values: readonly string[],
): ColumnSpec {
  return { name, label: valueLabel, kind: "category", values };
}

function measure(
  name: string,
  valueLabel: string,
  minimum: number,
  maximum: number,
): ColumnSpec {
  return { name, label: valueLabel, kind: "measure", minimum, maximum };
}

function date(name: string, valueLabel: string): ColumnSpec {
  return { name, label: valueLabel, kind: "date", months: 8 };
}

function relation(
  childTable: string,
  childColumn: string,
  parentTable: string,
  coverage = 0.88,
): RelationshipSpec {
  return {
    childTable,
    childColumn,
    parentTable,
    parentColumn: "id",
    coverage,
  };
}

function operationalDomain({
  id,
  name,
  summary,
  story,
  entity,
  entitySingular,
  activity,
  activitySingular,
  record,
  recordSingular,
  flagged,
  completed,
}: {
  id: CaseId;
  name: string;
  summary: string;
  story: string;
  entity: string;
  entitySingular: string;
  activity: string;
  activitySingular: string;
  record: string;
  recordSingular: string;
  flagged: string;
  completed: string;
}): DomainSpec {
  const entityKey =
    entity === "properties" ? "property_id" : `${entity.slice(0, -1)}_id`;
  const activityKey = `${activity.slice(0, -1)}_id`;
  return {
    id,
    name,
    summary,
    story,
    tables: [
      {
        name: entity,
        singular: entitySingular,
        plural: entity.replaceAll("_", " "),
        rowRange: [22, 30],
        displayColumn: "name",
        columns: [
          label(
            "name",
            `${entitySingular} name`,
            organizationPrefixes,
            organizationSuffixes,
          ),
          category("region", "region", regions),
        ],
      },
      {
        name: activity,
        singular: activitySingular,
        plural: activity.replaceAll("_", " "),
        rowRange: [58, 82],
        displayColumn: "id",
        columns: [
          category("kind", `${activitySingular} kind`, [
            "standard",
            "priority",
            "seasonal",
            "special",
          ]),
          date("started_on", `${activitySingular} date`),
        ],
      },
      {
        name: record,
        singular: recordSingular,
        plural: record.replaceAll("_", " "),
        rowRange: [110, 180],
        displayColumn: "id",
        columns: [
          measure("amount_cents", `${recordSingular} amount`, 1000, 180000),
          category("status", `${recordSingular} status`, [completed, flagged]),
        ],
      },
    ],
    relationships: [
      relation(activity, entityKey, entity),
      relation(record, activityKey, activity),
    ],
  };
}

export const domains: readonly DomainSpec[] = [
  {
    id: "margin",
    name: "The missing margin",
    summary:
      "A financial investigation into which accounts are distorting the quarter.",
    story:
      "The quarter is closed, but the account mix is still poorly understood. Use the customer, invoice, and contact records to identify which relationships matter and support the conclusion with the data.",
    tables: [
      {
        name: "customers",
        singular: "customer",
        plural: "customers",
        rowRange: [24, 34],
        displayColumn: "name",
        columns: [
          label(
            "name",
            "customer name",
            organizationPrefixes,
            organizationSuffixes,
          ),
          category("region", "region", regions),
        ],
      },
      {
        name: "invoices",
        singular: "invoice",
        plural: "invoices",
        rowRange: [130, 210],
        displayColumn: "id",
        columns: [
          measure("amount_cents", "invoice amount", 8000, 198000),
          date("issued_on", "invoice date"),
        ],
      },
      {
        name: "contacts",
        singular: "contact",
        plural: "contacts",
        rowRange: [34, 70],
        displayColumn: "name",
        columns: [
          label("name", "contact name", people, surnames),
          category("role", "contact role", ["owner", "billing", "operations"]),
        ],
      },
    ],
    relationships: [
      relation("invoices", "customer_id", "customers"),
      relation("contacts", "customer_id", "customers", 0.76),
    ],
  },
  {
    id: "freight",
    name: "The delayed network",
    summary: "A logistics case tracing where expensive delays are taking root.",
    story:
      "The delivery network is accumulating expensive delays without a clear operational explanation. Trace shipments through routes and drivers to isolate where cost and reliability begin to break down.",
    tables: [
      {
        name: "routes",
        singular: "route",
        plural: "routes",
        rowRange: [12, 18],
        displayColumn: "code",
        columns: [
          label("code", "route code", ["RT"]),
          category("region", "route region", regions),
        ],
      },
      {
        name: "drivers",
        singular: "driver",
        plural: "drivers",
        rowRange: [18, 28],
        displayColumn: "name",
        columns: [
          label("name", "driver name", people, surnames),
          category("home_region", "home region", regions),
        ],
      },
      {
        name: "shipments",
        singular: "shipment",
        plural: "shipments",
        rowRange: [145, 220],
        displayColumn: "id",
        columns: [
          measure("cost_cents", "shipment cost", 9000, 239000),
          category("status", "shipment status", ["delivered", "delayed"]),
          date("dispatched_on", "dispatch date"),
        ],
      },
    ],
    relationships: [
      relation("shipments", "route_id", "routes"),
      relation("shipments", "driver_id", "drivers"),
    ],
  },
  {
    id: "marketplace",
    name: "The return spiral",
    summary:
      "A marketplace case connecting seller performance, orders, and customer returns.",
    story:
      "Returns are eroding marketplace performance, but the impact is uneven across the seller base. Connect sellers, listings, orders, and returns to determine where the problem is concentrated.",
    tables: [
      {
        name: "sellers",
        singular: "seller",
        plural: "sellers",
        rowRange: [20, 30],
        displayColumn: "name",
        columns: [
          label("name", "seller name", organizationPrefixes, [
            "Market",
            "Goods",
            "Supply",
          ]),
          category("region", "seller region", regions),
        ],
      },
      {
        name: "listings",
        singular: "listing",
        plural: "listings",
        rowRange: [64, 92],
        displayColumn: "id",
        columns: [
          category("category", "listing category", [
            "home",
            "outdoor",
            "tech",
            "apparel",
          ]),
        ],
      },
      {
        name: "orders",
        singular: "order",
        plural: "orders",
        rowRange: [150, 230],
        displayColumn: "id",
        columns: [
          measure("amount_cents", "order amount", 1200, 151200),
          date("ordered_on", "order date"),
        ],
      },
      {
        name: "returns",
        singular: "return",
        plural: "returns",
        rowRange: [22, 48],
        displayColumn: "id",
        columns: [
          category("reason", "return reason", ["damaged", "late", "incorrect"]),
        ],
      },
    ],
    relationships: [
      relation("listings", "seller_id", "sellers"),
      relation("orders", "listing_id", "listings"),
      relation("returns", "order_id", "orders", 0.72),
    ],
  },
  {
    id: "research",
    name: "The contaminated signal",
    summary:
      "A research case tracing suspicious readings through experiments and validation records.",
    story:
      "A batch of observations has been flagged during review, and the research team needs to understand the scope. Follow the records from researchers through experiments to determine which signals deserve attention.",
    tables: [
      {
        name: "researchers",
        singular: "researcher",
        plural: "researchers",
        rowRange: [18, 26],
        displayColumn: "name",
        columns: [
          label("name", "researcher name", people, surnames),
          category("division", "division", [
            "Bio",
            "Climate",
            "Materials",
            "Systems",
          ]),
        ],
      },
      {
        name: "experiments",
        singular: "experiment",
        plural: "experiments",
        rowRange: [48, 72],
        displayColumn: "id",
        columns: [
          category("discipline", "discipline", [
            "cell",
            "water",
            "alloy",
            "sensor",
          ]),
          date("started_on", "experiment date"),
        ],
      },
      {
        name: "observations",
        singular: "observation",
        plural: "observations",
        rowRange: [105, 185],
        displayColumn: "id",
        columns: [
          measure("signal", "signal", 20, 920),
          category("status", "observation status", ["verified", "flagged"]),
        ],
      },
    ],
    relationships: [
      relation("experiments", "researcher_id", "researchers"),
      relation("observations", "experiment_id", "experiments", 0.82),
    ],
  },
  {
    id: "events",
    name: "The empty house",
    summary:
      "An event operations case connecting venues, programming, ticket sales, and refunds.",
    story:
      "Ticket refunds are obscuring which events and venues actually performed well. Reconstruct the operating picture from venues, events, and ticket records before drawing a conclusion.",
    tables: [
      {
        name: "venues",
        singular: "venue",
        plural: "venues",
        rowRange: [14, 20],
        displayColumn: "name",
        columns: [
          label(
            "name",
            "venue name",
            ["Harbor", "Atlas", "Civic", "Juniper"],
            ["Hall", "Stage", "Center"],
          ),
          category("city", "city", ["Portland", "Austin", "Denver", "Raleigh"]),
        ],
      },
      {
        name: "events",
        singular: "event",
        plural: "events",
        rowRange: [45, 68],
        displayColumn: "id",
        columns: [
          category("category", "event category", [
            "music",
            "comedy",
            "sport",
            "talk",
          ]),
          date("held_on", "event date"),
        ],
      },
      {
        name: "tickets",
        singular: "ticket",
        plural: "tickets",
        rowRange: [145, 220],
        displayColumn: "id",
        columns: [
          measure("price_cents", "ticket price", 1500, 19500),
          category("status", "ticket status", ["sold", "refunded"]),
        ],
      },
    ],
    relationships: [
      relation("events", "venue_id", "venues"),
      relation("tickets", "event_id", "events"),
    ],
  },
  operationalDomain({
    id: "clinic",
    name: "The treatment gap",
    summary:
      "A clinic case tracing unusual treatment outcomes across patients and appointments.",
    story:
      "Several treatments have been escalated for review, but the clinic has no concise view of the affected patient activity. Use appointments and treatment records to establish the pattern.",
    entity: "patients",
    entitySingular: "patient",
    activity: "appointments",
    activitySingular: "appointment",
    record: "treatments",
    recordSingular: "treatment",
    flagged: "escalated",
    completed: "cleared",
  }),
  operationalDomain({
    id: "campus",
    name: "The course anomaly",
    summary:
      "A campus case connecting students, enrollments, and assessment records.",
    story:
      "Assessment records are producing an uneven review queue across the campus. Connect students, enrollments, and assessments to show where the workload and outcomes are concentrated.",
    entity: "students",
    entitySingular: "student",
    activity: "enrollments",
    activitySingular: "enrollment",
    record: "assessments",
    recordSingular: "assessment",
    flagged: "review",
    completed: "graded",
  }),
  operationalDomain({
    id: "studio",
    name: "The release slip",
    summary:
      "A studio case following projects, production cycles, and release costs.",
    story:
      "Production costs and overdue work are making the release pipeline difficult to read. Trace projects through production cycles and release costs to identify the strongest signal.",
    entity: "projects",
    entitySingular: "project",
    activity: "production_cycles",
    activitySingular: "production cycle",
    record: "release_costs",
    recordSingular: "release cost",
    flagged: "overdue",
    completed: "shipped",
  }),
  operationalDomain({
    id: "farm",
    name: "The failing harvest",
    summary: "A farm case tracing fields, crop cycles, and harvest yields.",
    story:
      "Recent harvest records show failed collections alongside healthy output. Compare fields, crop cycles, and harvests to determine where the operation is losing yield.",
    entity: "fields",
    entitySingular: "field",
    activity: "crop_cycles",
    activitySingular: "crop cycle",
    record: "harvests",
    recordSingular: "harvest",
    flagged: "failed",
    completed: "collected",
  }),
  operationalDomain({
    id: "hotel",
    name: "The refund wave",
    summary:
      "A hospitality case connecting properties, stays, and guest charges.",
    story:
      "Refunded charges are distorting the apparent performance of the property portfolio. Follow stays and charges back to each property to separate reliable revenue from exceptions.",
    entity: "properties",
    entitySingular: "property",
    activity: "stays",
    activitySingular: "stay",
    record: "charges",
    recordSingular: "charge",
    flagged: "refunded",
    completed: "settled",
  }),
  operationalDomain({
    id: "energy",
    name: "The grid drift",
    summary:
      "An energy case following sites, operating periods, and meter readings.",
    story:
      "Anomalous readings have appeared across the operating network. Use sites, operating periods, and meter readings to locate the drift and quantify its impact.",
    entity: "sites",
    entitySingular: "site",
    activity: "operating_periods",
    activitySingular: "operating period",
    record: "readings",
    recordSingular: "reading",
    flagged: "anomalous",
    completed: "verified",
  }),
  operationalDomain({
    id: "support",
    name: "The unresolved queue",
    summary:
      "A customer support case connecting accounts, tickets, and response costs.",
    story:
      "Escalations are building inside the support queue without a clear account-level view. Connect accounts, tickets, and responses to determine where the pressure is coming from.",
    entity: "accounts",
    entitySingular: "account",
    activity: "tickets",
    activitySingular: "ticket",
    record: "responses",
    recordSingular: "response",
    flagged: "escalated",
    completed: "resolved",
  }),
];
