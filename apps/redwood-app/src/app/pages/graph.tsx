import { NavBar } from "@/app/components/NavBar";
import { GraphView } from "@/app/components/GraphView";

export const GraphPage = () => {
  return (
    <div style={{ minHeight: "100vh", background: "#fafafa" }}>
      <NavBar active="graph" />
      <GraphView />
    </div>
  );
};
