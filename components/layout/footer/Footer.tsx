"use client";

import React from "react";
import { FooterLinks } from "./FooterLinks";
import { DEFAULT_BOTTOM_LINKS, DEFAULT_SECTIONS } from "./constants";
import { FooterProps } from "./types";

export function Footer({ sections = DEFAULT_SECTIONS, bottomLinks = DEFAULT_BOTTOM_LINKS, currentYear = new Date().getFullYear(), }: FooterProps) {
  return (
    <footer className="w-full bg-[#15803d]/20 border-t border-[#15803d]/30 transition-theme">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {sections.map((section) => (
            <FooterLinks key={section.title} title={section.title} links={section.links ?? []} />
          ))}
        </div>

        <div className="pt-8 border-t border-[#15803d]/30 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-[#15803d]/80 transition-theme">
            © {currentYear} The Tarlac Chronicle. All rights reserved.
          </p>
          <div className="flex gap-6">
            {bottomLinks.map((link) => (
              <a
                key={`bottom-${link.label}`}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className="text-sm text-[#15803d]/80 hover:text-[#15803d] transition-theme"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
