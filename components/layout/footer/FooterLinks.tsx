"use client";

import React from "react";
import { LinkItem } from "./types";

interface FooterLinksProps {
  title: string;
  links: LinkItem[];
}

export function FooterLinks({ title, links }: FooterLinksProps) {
  return (
    <div>
      <h3 className="font-semibold text-[#15803d] mb-4 transition-theme">{title}</h3>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={`${title}-${link.label}`}>
            <a
              href={link.href}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
              className="text-[#15803d]/80 hover:text-[#15803d] transition-theme"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
