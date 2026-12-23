/** « __Host- » : le navigateur refuse ce cookie hors HTTPS ou s'il vient d'un sous-domaine. */
export const ADMIN_COOKIE = process.env.NODE_ENV === "production" ? "__Host-rosca-admin" : "rosca-admin";
