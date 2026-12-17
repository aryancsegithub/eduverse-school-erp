import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { RoleCode } from "@prisma/client";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPortalHomePath(roleCode: RoleCode | string): string {
  switch (roleCode) {
    case "SUPER_ADMIN":
      return "/super-admin";
    case "SCHOOL_ADMIN":
    case "PRINCIPAL":
    case "STAFF":
    case "ACCOUNTANT":
    case "LIBRARIAN":
      return "/admin";
    case "TEACHER":
      return "/teacher";
    case "STUDENT":
      return "/student";
    case "PARENT":
      return "/parent";
    case "HOME_TUTOR":
      return "/tutor";
    default:
      return "/login";
  }
}
