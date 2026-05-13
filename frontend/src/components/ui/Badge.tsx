import "./Badge.scss";
const Badge = ({ value }: { value: string }) => (
  <span className={`badge badge-${value.toLowerCase()}`}>{value.split("_").join(" ")}</span>
);
export default Badge;
