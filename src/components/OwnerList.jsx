import { getAvatarClass } from "../lib/format";

export default function OwnerList({ owners, peopleMap, compact = false }) {
  return (
    <div className={`owners-cell ${compact ? "is-compact" : ""}`}>
      {owners.map((code) => {
        const person = peopleMap.get(code);
        const name = person ? person.name : code;
        const label = person ? `${person.name} (${person.role})` : code;

        return (
          <span key={code} className="owner-entry" title={label}>
            <span className={`${getAvatarClass(code)} avatar-sm`}>{code}</span>
            <span className="owner-full-name">{name}</span>
          </span>
        );
      })}
    </div>
  );
}
