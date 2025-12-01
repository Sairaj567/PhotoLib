import styles from "./page.module.css";
import Link from "next/link";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className="container">
        <header className={styles.header}>
          <h1 className="fade-in">Our Memories</h1>
          <p className="fade-in" style={{ animationDelay: "0.2s" }}>
            A collection of our beautiful moments together.
          </p>
        </header>
        
        <div className={styles.actions}>
          <Link href="/calendar" className="btn-primary fade-in" style={{ animationDelay: "0.4s" }}>
            View Calendar
          </Link>
          <Link href="/random" className="btn-primary fade-in" style={{ animationDelay: "0.5s" }}>
            Random Memory
          </Link>
        </div>
      </div>
    </main>
  );
}
