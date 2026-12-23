import { Fragment } from "react";

export function ContentMeta({ items }: { items: Array<{ label: string; value: string | string[] }> }) {
  return (
    <dl className="facts">
      {items.map(({ label, value }) => (
        <Fragment key={label}>
          <dt>{label}</dt>
          <dd>{Array.isArray(value) ? value.join(", ") : value}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
