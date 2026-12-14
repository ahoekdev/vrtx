import NavLink from "./nav-link";
import styles from "./site-nav.module.css";

export default function SiteNav() {
  return (
    <nav className={styles.nav}>
      <NavLink href="/">Home</NavLink>
      <NavLink href="/signup">Sign up</NavLink>
    </nav>
  );
}
