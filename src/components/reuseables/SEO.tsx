import { Helmet } from "react-helmet-async";

type SEOProps = {
	title: string;
	description?: string;
	name?: string;
	type?: "website" | "article" | "profile" | "video" | "music"; // Common types
	image?: string;
	url?: string;
};

export default function SEO({
	title,
	description = "Discover amazing content on Feelingz.",
	name = "@Feelingz", // Default Twitter handle
	type = "website",
	image = "https://feelingz.com/default-image.jpg",
	url = "https://feelingz.com",
}: SEOProps) {
	return (
		<Helmet>
			{/* Standard Meta Tags */}
			<title>{`Feelingz ${title && `| ${title}`}`}</title>
			<meta name="description" content={description} />
			<meta charSet="utf-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1" />
			<link rel="canonical" href={url} />

			{/* OpenGraph Meta Tags (for Facebook, LinkedIn, etc.) */}
			<meta property="og:site_name" content="Feelingz" />
			<meta property="og:type" content={type} />
			<meta property="og:title" content={title} />
			<meta property="og:description" content={description} />
			<meta property="og:image" content={image} />
			<meta property="og:image:secure_url" content={image} />
			<meta property="og:url" content={url} />

			{/* Twitter Meta Tags */}
			<meta name="twitter:creator" content={name} />
			<meta name="twitter:card" content="summary_large_image" />
			<meta name="twitter:title" content={title} />
			<meta name="twitter:description" content={description} />
			<meta name="twitter:image" content={image} />

			{/* Google Site Verification */}
			<meta
				name="google-site-verification"
				content="TguFgijrfabaXGZ21Ju-CGgvj3wrv6SudMQkK5GFyyA"
			/>
		</Helmet>
	);
}
