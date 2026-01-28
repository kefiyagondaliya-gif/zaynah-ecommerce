import Navbar from "./Navbar";

function FrontendLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default FrontendLayout;
