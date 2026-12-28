import { useAuth } from "../../auth/AuthContext";
import ActionButton from "../../components/ActionButton";
import DataTable, { Actions, TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import Pages from "../../components/Pages";
import QueryView from "../../components/QueryView";
import { usePagedList } from "../../hooks/usePagedList";
import DashboardHeading from "../../layouts/DashboardHeading";
import { blockVendor, getPeoplePage, setRole, unblockVendor } from "../../services/admin";
import { onDate } from "../../utils/format";

const COLUMNS = [
  { label: "Name", width: 28 },
  { label: "Can", width: 15 },
  { label: "Joined", width: 13 },
  { label: "", width: 44, num: true },
];
const SHOW = [
  ["all", "Everyone"],
  ["user", "Travellers"],
  ["vendor", "Vendors"],
  ["admin", "Admins"],
  ["blocked", "Blocked"],
];
const ROLES = {
  user: { name: "a traveller", short: "traveller", can: "Buy tickets", result: "They can only buy tickets." },
  vendor: {
    name: "a vendor",
    short: "vendor",
    can: "Sell tickets",
    result: "They can add tickets and see who has booked them.",
  },
  admin: {
    name: "an admin",
    short: "admin",
    can: "Manage the site",
    result: "They can approve tickets, change what people can do and see every booking.",
  },
};
const REFRESH = ["people", "tickets", "admin-tickets"];
const canDo = (person) => {
  if (person.isFraud) return "Blocked";
  return person.isSuperAdmin ? "Super admin" : ROLES[person.role]?.can;
};

const RoleButton = ({ person, role }) => {
  const { name, short, result } = ROLES[role];
  return (
    <ActionButton
      variant="quiet"
      small
      run={() => setRole(person._id, role)}
      done={`${person.name} is now ${name}`}
      refresh={REFRESH}
      confirm={{
        title: `Make ${person.name} ${name}?`,
        body: `${result} It takes effect when they next open the site.`,
        yes: `Make ${short}`,
        danger: false,
      }}
    >
      Make {short}
    </ActionButton>
  );
};

const BlockButton = ({ person }) => (
  <ActionButton
    variant="bad"
    small
    run={() => blockVendor(person._id)}
    done="Vendor blocked"
    refresh={REFRESH}
    confirm={{
      title: `Block ${person.name}?`,
      body: "All of their tickets disappear from the site. You can unblock them later.",
      yes: "Block vendor",
    }}
  >
    Block
  </ActionButton>
);

const PersonActions = ({ person, me }) => {
  if (person._id === me._id) return <span className="text-mute">This is you</span>;
  if (person.isSuperAdmin) return <span className="text-mute">Can't be changed</span>;
  if (person.role === "admin" && !me.isSuperAdmin) {
    return <span className="text-mute">Only the super admin can change this</span>;
  }
  if (person.isFraud) {
    return (
      <ActionButton
        variant="quiet"
        small
        run={() => unblockVendor(person._id)}
        done="Vendor unblocked"
        refresh={REFRESH}
      >
        Unblock vendor
      </ActionButton>
    );
  }
  const otherRoles = Object.keys(ROLES).filter((role) => role !== person.role && (role !== "admin" || me.isSuperAdmin));
  return (
    <>
      {otherRoles.map((role) => (
        <RoleButton key={role} person={person} role={role} />
      ))}
      {person.role === "vendor" && <BlockButton person={person} />}
    </>
  );
};

const People = () => {
  const { user } = useAuth();
  const { query, controls, pages } = usePagedList("people", getPeoplePage);
  const rowFor = (person) => ({
    key: person._id,
    cells: [
      <TwoLines top={person.name} bottom={person.email} />,
      canDo(person),
      onDate(person.createdAt),
      <Actions>
        <PersonActions person={person} me={user} />
      </Actions>,
    ],
  });

  return (
    <>
      <DashboardHeading title="People">Change what someone can do, or block a vendor who cheats.</DashboardHeading>
      <ListFilter label="Find a name or email" options={SHOW} {...controls} />
      <QueryView query={query} loading="Loading people">
        {({ users }) =>
          users.length ? (
            <DataTable label="People" columns={COLUMNS} rows={users.map(rowFor)} />
          ) : (
            <Notice title="No one here">Try another search or show everyone.</Notice>
          )
        }
      </QueryView>
      <Pages {...pages} />
    </>
  );
};

export default People;
