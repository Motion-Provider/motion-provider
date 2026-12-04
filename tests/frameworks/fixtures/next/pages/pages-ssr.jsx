import Animated from "../animated.jsx";

export function getServerSideProps({ query }) {
  return {
    props: { probe: typeof query.probe === "string" ? query.probe : "" },
  };
}

export default function Page({ probe }) {
  return (
    <main data-pages-request={probe}>
      <Animated id="next-pages-ssr-animation" />
    </main>
  );
}
