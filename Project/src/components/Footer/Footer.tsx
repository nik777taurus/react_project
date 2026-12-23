import React from "react";
import styles from "./Footer.module.scss";

const SOCIAL_LINKS = [
  { href: "https://vk.com", label: "ВКонтакте", icon: "/img/icons/vk.svg" },
  {
    href: "https://youtube.com",
    label: "YouTube",
    icon: "/img/icons/youtube.svg",
  },
  { href: "https://ok.ru", label: "Одноклассники", icon: "/img/icons/ok.svg" },
  {
    href: "https://telegram.org",
    label: "Telegram",
    icon: "/img/icons/tg.svg",
  },
];

export const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.socials}>
        {SOCIAL_LINKS.map(({ href, label, icon }) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
          >
            <img src={icon} alt="" className={styles.socialIcon} />
          </a>
        ))}
      </div>
    </div>
  </footer>
);
