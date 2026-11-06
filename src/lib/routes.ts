export const CONVERSATION_ROUTE_REGEX = /^\/chat\/[^/?#]+(?:\/.*)?$/i;
export const PROFILE_ROUTE_REGEX = /^\/profile(?:\/|[?#]|$)/i;
export const CHAT_LISTING_ROUTE_REGEX = /^\/chat\/?(?:[?#].*)?$/i;
export const HEADER_VARIANT_ROUTES_REGEX =
	/^\/(?:friends|notifications|bookmarks|settings|chat\/[^/?#]+)(?:\/.*)?$/i;

export const normalizePathname = (pathname: string): string => {
	if (!pathname) return "/";
	const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, "");
	return clean === "" ? "/" : clean;
};

export const isConversationRoute = (pathname: string): boolean => {
	return CONVERSATION_ROUTE_REGEX.test(normalizePathname(pathname));
};

export const isProfileRoute = (pathname: string): boolean => {
	return PROFILE_ROUTE_REGEX.test(pathname);
};

export const isChatListingRoute = (pathname: string): boolean => {
	return /^\/chat$/i.test(normalizePathname(pathname));
};

export const isHeaderVariantRoute = (pathname: string): boolean => {
	return HEADER_VARIANT_ROUTES_REGEX.test(normalizePathname(pathname));
};

