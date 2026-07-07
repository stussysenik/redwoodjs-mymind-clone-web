import { NavBar } from "@/app/components/NavBar";
import { CardDetail } from "@/app/components/CardDetail";

export const CardPage = ({ params }: { params: { id: string } }) => {
  return (
    <div style={{ minHeight: "100vh", background: "#fafafa" }}>
      <NavBar active="home" />
      <CardDetail id={params.id} />
    </div>
  );
};
