/**
 * Adresse brouillée de l'espace admin : /e/<NEXT_PUBLIC_ADMIN_SLUG>. Le code étant public, elle vit dans
 * l'environnement. Elle décourage les robots, mais ce n'est pas un secret, car le « © » du pied de page y mène :
 * la vraie protection reste requireAdmin().
 */
const slug = process.env.NEXT_PUBLIC_ADMIN_SLUG ?? "";

/** Sans adresse valide, l'espace admin répond 404. */
export const hasAdminPath = /^[a-z0-9]{12,}$/.test(slug);
export const ADMIN_PATH = `/e/${slug}`;
export const LOGIN_PATH = `${ADMIN_PATH}/connexion`;
