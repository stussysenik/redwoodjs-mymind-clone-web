import { NavBar } from "@/app/components/NavBar";
import { Feed } from "@/app/components/Feed";

export const Home = () => {
  return (
    <div style={{ minHeight: "100vh", background: "#fafafa" }}>
      <NavBar active="home" />
      <Feed />
    </div>
  );
};
