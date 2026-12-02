<?php
/**
 * Template Name: CBD – Home (Bath & Kitchen Remodeling)
 * Template Post Type: page
 *
 * Full-width landing page template for Columbus Bath Design.
 * It renders its own top bar, header, sections and footer, but still calls
 * wp_head() / wp_footer() so plugins, SEO and analytics keep working.
 *
 * Edit the copy in the $cbd array below, or swap images by pasting
 * Media Library URLs. Assets are loaded from cbd-functions.php.
 *
 * @package CBD
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$cbd_img = function ( $file ) {
	return esc_url( get_stylesheet_directory_uri() . '/cbd-assets/img/' . $file );
};

/* -------------------------------------------------------------------------
 * Content — change text, links and images here.
 * ---------------------------------------------------------------------- */
$cbd = array(
	'phone'       => '(614) 524-4219',
	'phone_href'  => 'tel:+16145244219',
	'address'     => '811 W 3rd Ave, Columbus, OH 43212',
	'estimate'    => home_url( '/free-estimate/' ),
	'portfolio'   => home_url( '/project-portfolio/' ),
	'review_url'  => '#',
	'payment_url' => '#',
	'instagram'   => 'https://www.instagram.com/columbusbathdesign/',
	'socials'     => array(
		'facebook'  => '#',
		'google'    => '#',
		'yelp'      => '#',
		'houzz'     => '#',
		'instagram' => 'https://www.instagram.com/columbusbathdesign/',
		'pinterest' => '#',
	),

	'hero' => array(
		'title' => 'Bathroom &amp; Kitchen Remodeling in Columbus, OH, Designed and Installed In-House',
		'text'  => 'Custom remodeling solutions for bathrooms and kitchens with expert design, quality materials, and a seamless, in-house installation process. One trusted team for beautiful, functional spaces in your home.',
		'image' => $cbd_img( 'hero.jpg' ),
	),

	'services_intro' => array(
		'eyebrow' => 'Bathroom &amp; Kitchen Remodeling',
		'title'   => 'Remodeling Services for Columbus Homes',
		'text'    => 'At Columbus Bath Design, we specialize in <strong>high-quality bathroom and kitchen remodeling</strong> for homeowners throughout Columbus, OH, and the surrounding Central Ohio area. From modern bathroom upgrades to complete kitchen transformations, our in-house team delivers a seamless experience from design to installation.',
	),

	'primary_services' => array(
		array(
			'icon'  => 'bath',
			'title' => 'Bathroom Remodeling',
			'text'  => 'Create a more comfortable, beautiful, and functional bathroom.',
			'btn'   => 'Explore Bathroom Services',
			'url'   => home_url( '/bathroom-remodeling/' ),
			'image' => $cbd_img( 'service-bathroom.jpg' ),
		),
		array(
			'icon'  => 'kitchen',
			'title' => 'Kitchen Remodeling',
			'text'  => 'Design and build a kitchen that fits your home, lifestyle, and style.',
			'btn'   => 'Explore Kitchen Services',
			'url'   => home_url( '/kitchen-remodeling/' ),
			'image' => $cbd_img( 'service-kitchen.jpg' ),
		),
	),

	'secondary_services' => array(
		array( 'title' => 'Vanities, Cabinetry &amp; Storage Solutions', 'url' => home_url( '/vanities-cabinetry/' ), 'image' => $cbd_img( 'service-vanities.jpg' ) ),
		array( 'title' => 'Quartz, Stone Shower Walls and Countertops', 'url' => home_url( '/quartz-stone/' ), 'image' => $cbd_img( 'service-quartz.jpg' ) ),
		array( 'title' => 'Custom Kitchen Cabinetry &amp; Design', 'url' => home_url( '/custom-kitchen-cabinetry/' ), 'image' => $cbd_img( 'service-cabinetry.jpg' ) ),
	),

	'why' => array(
		'title_html' => 'Why Columbus Homeowners Choose a <span>Local, Family-Owned</span> Remodeler',
		'text'       => 'Every project is handled in-house, from design and product selection to installation. We take pride in quality craftsmanship, clear communication, and a remodeling experience that’s tailored to your home and your goals.',
		'cards'      => array(
			array(
				'title' => 'See, feel, and plan your dream bathroom with a specialist.',
				'text'  => 'Visit our design center to explore materials, view inspiration, and work with our team to create a bathroom that fits your space, style, and budget.',
				'btn'   => 'Visit the Design Center',
				'url'   => home_url( '/design-center/' ),
				'image' => $cbd_img( 'why-design-center.jpg' ),
			),
			array(
				'title' => 'A seamless, personalized experience for your kitchen remodel.',
				'text'  => 'From layout and materials to finishes and installation, our team guides you through every step to create a kitchen that’s beautiful, functional, and built to last.',
				'btn'   => 'Learn More',
				'url'   => home_url( '/kitchen-remodeling/' ),
				'image' => $cbd_img( 'why-kitchen.jpg' ),
			),
		),
	),

	'experts' => array(
		'title' => 'Central Ohio’s Trusted Bathroom &amp; Kitchen Remodeling Experts',
		'text'  => 'Columbus Bath Design is a full-service remodeling company with the experience, products, and in-house team to bring your bathroom or kitchen vision to life. We’re trusted for a local, family-owned business with a reputation for quality, transparency, and lasting results.',
		'image' => $cbd_img( 'showroom.jpg' ),
		'items' => array(
			array( 'In-House Installation', 'Our skilled, local team handles the work — no subcontractors.' ),
			array( 'Full-Service Remodeling', 'Design, products, and installation for bathrooms and kitchens.' ),
			array( 'Trusted Materials', 'We work with top brands and high-quality, durable products.' ),
			array( 'Design Guidance', 'Personalized recommendations to match your style, space, and budget.' ),
			array( 'A Range of Options', 'From simple upgrades to complete renovations.' ),
		),
	),

	// Replace with <img> logo URLs if you have brand artwork licensed for use.
	'brands' => array( 'KOHLER', 'MOEN', 'ONYX', 'CAMBRIA', 'SCHULER' ),

	'areas' => array(
		'Columbus'        => array( 'Clintonville', 'German Village', 'Short North', 'Victorian Village' ),
		'Dublin'          => array(),
		'Worthington'     => array(),
		'Westerville'     => array(),
		'Upper Arlington' => array(),
		'New Albany'      => array(),
		'Hilliard'        => array(),
		'Gahanna'         => array(),
		'More Areas'      => array( 'Bexley', 'Grandview Heights', 'Powell', 'Lewis Center', 'Grove City' ),
	),

	'faqs' => array(
		array( 'How long does a bathroom or kitchen remodel take?', 'Most bathroom remodels are completed in 1–3 weeks and kitchen remodels in 3–8 weeks, depending on scope, product lead times and any structural changes. We give you a clear timeline before work begins.' ),
		array( 'Do you handle both design and installation?', 'Yes. Our team manages everything in-house — design, product selection, ordering and installation — so you have one point of contact from start to finish.' ),
		array( 'Can I see materials before I make a decision?', 'Absolutely. Visit our Columbus design center to see and touch vanities, cabinetry, quartz, tile and fixtures before you choose.' ),
		array( 'Do you offer financing for remodeling projects?', 'We offer flexible financing options for qualified homeowners. Ask our team for current plans during your free estimate.' ),
		array( 'What areas do you serve?', 'We serve Columbus and surrounding Central Ohio communities including Dublin, Worthington, Westerville, Upper Arlington, New Albany, Hilliard and Gahanna.' ),
	),

	'instagram_handle' => '@columbusbathdesign',
	'instagram_images' => array(
		$cbd_img( 'ig-1.jpg' ),
		$cbd_img( 'ig-2.jpg' ),
		$cbd_img( 'ig-3.jpg' ),
		$cbd_img( 'ig-4.jpg' ),
		$cbd_img( 'ig-5.jpg' ),
		$cbd_img( 'ig-6.jpg' ),
	),

	'reviews' => array(
		array( 'name' => 'Amanda R.', 'source' => 'google', 'text' => 'The team was fantastic from design to installation. Our new bathroom looks amazing!' ),
		array( 'name' => 'Mark T.', 'source' => 'houzz', 'text' => 'Professional, on time, and great communication throughout the project.' ),
		array( 'name' => 'Jennifer L.', 'source' => 'facebook', 'text' => 'We love our new kitchen! The design process was easy and the results are beautiful.' ),
		array( 'name' => 'David K.', 'source' => 'yelp', 'text' => 'High-quality work and a team that truly cares about the details.' ),
	),

	'associations' => array( 'NKBA', 'NARI', 'Columbus Chamber', 'OHBA', 'BBB' ),

	'footer_cols' => array(
		'About Columbus Bath Design' => array(
			'About Us'                                  => home_url( '/about/' ),
			'The Columbus Bath Design Difference'       => home_url( '/difference/' ),
			'Our In-House Installation Team'            => home_url( '/our-team/' ),
			'Customer Reviews'                          => home_url( '/reviews/' ),
			'Project Portfolio'                         => home_url( '/project-portfolio/' ),
			'Service Areas'                             => home_url( '/service-areas/' ),
		),
		'Services' => array(
			'Bathroom Remodeling'                => home_url( '/bathroom-remodeling/' ),
			'Kitchen Remodeling'                 => home_url( '/kitchen-remodeling/' ),
			'Vanities &amp; Tile Showers'        => home_url( '/vanities-cabinetry/' ),
			'Quartz &amp; Stone'                 => home_url( '/quartz-stone/' ),
			'Custom Cabinetry &amp; Design'      => home_url( '/custom-kitchen-cabinetry/' ),
			'Countertops &amp; Backsplashes'     => home_url( '/countertops/' ),
		),
		'Resources' => array(
			'Remodeling FAQs'  => home_url( '/faqs/' ),
			'Pricing'          => home_url( '/pricing/' ),
			'Our Materials'    => home_url( '/materials/' ),
			'Warranty'         => home_url( '/warranty/' ),
			'Make a Payment'   => '#',
			'Blog'             => home_url( '/blog/' ),
		),
	),

	/*
	 * Optional: paste a form plugin shortcode (Contact Form 7, WPForms,
	 * Gravity Forms…) to replace the built-in estimate form, e.g.
	 * '[contact-form-7 id="123" title="Free Estimate"]'
	 */
	'form_shortcode' => '',
);

$cbd = apply_filters( 'cbd_home_content', $cbd );

/* -------------------------------------------------------------------------
 * Small helpers.
 * ---------------------------------------------------------------------- */
if ( ! function_exists( 'cbd_icon' ) ) {
	/**
	 * Inline SVG icon set (stroke icons, currentColor).
	 */
	function cbd_icon( $name, $size = 20 ) {
		$p = array(
			'phone'     => '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
			'pin'       => '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
			'mail'      => '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
			'arrow'     => '<path d="M5 12h14M13 6l6 6-6 6"/>',
			'chevron'   => '<path d="m6 9 6 6 6-6"/>',
			'check'     => '<path d="M20 6 9 17l-5-5"/>',
			'menu'      => '<path d="M3 6h18M3 12h18M3 18h18"/>',
			'close'     => '<path d="M18 6 6 18M6 6l12 12"/>',
			'bath'      => '<path d="M4 12h16v3a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-3z"/><path d="M6 12V5a2 2 0 0 1 3.4-1.4L10 4"/><path d="M7 20l-1 2M17 20l1 2M2 12h20"/>',
			'kitchen'   => '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/><circle cx="7" cy="6" r=".6"/><circle cx="11" cy="6" r=".6"/><path d="M13 13h4M13 17h4"/>',
			'instagram' => '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
			'facebook'  => '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
			'pinterest' => '<circle cx="12" cy="12" r="10"/><path d="M9.5 21 12 11M10 14.5c.5 1 1.5 1.5 2.5 1.5 2.5 0 4-2.2 4-5a4.5 4.5 0 0 0-9 .5c0 1 .3 1.8.8 2.3"/>',
			'google'    => '<path d="M21 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5a4.3 4.3 0 0 1-1.9 2.8v2.3h3a9 9 0 0 0 2.9-6.8z"/><path d="M12 21a8.9 8.9 0 0 0 6.1-2.2l-3-2.3a5.6 5.6 0 0 1-8.3-2.9H3.7v2.4A9 9 0 0 0 12 21z"/><path d="M6.8 13.6a5.4 5.4 0 0 1 0-3.5V7.7H3.7a9 9 0 0 0 0 8.1z"/><path d="M12 6.6c1.3 0 2.5.5 3.4 1.3l2.6-2.6A9 9 0 0 0 3.7 7.7l3.1 2.4A5.4 5.4 0 0 1 12 6.6z"/>',
			'yelp'      => '<path d="M12 3v8l-5-6M12 11l7-2M12 11l5 6M12 11l-6 4"/>',
			'houzz'     => '<path d="M6 3v18h5v-6h2v6h5V9l-7-2V3z"/>',
			'access'    => '<circle cx="12" cy="4.5" r="2"/><path d="M5 8.5 12 10l7-1.5M12 10v5l-3 6M12 15l3 6"/>',
			'star'      => '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
		);
		if ( ! isset( $p[ $name ] ) ) {
			return '';
		}
		$fill = ( 'star' === $name ) ? 'currentColor' : 'none';
		return sprintf(
			'<svg class="cbd-ico cbd-ico--%1$s" width="%2$d" height="%2$d" viewBox="0 0 24 24" fill="%3$s" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">%4$s</svg>',
			esc_attr( $name ),
			(int) $size,
			$fill,
			$p[ $name ]
		);
	}
}

if ( ! function_exists( 'cbd_stars' ) ) {
	function cbd_stars( $count = 5, $size = 16 ) {
		$out = '<span class="cbd-stars" role="img" aria-label="' . esc_attr( $count ) . ' out of 5 stars">';
		for ( $i = 0; $i < $count; $i++ ) {
			$out .= cbd_icon( 'star', $size );
		}
		return $out . '</span>';
	}
}

if ( ! function_exists( 'cbd_logo' ) ) {
	/**
	 * Uses the Customizer logo when set; otherwise an inline badge.
	 */
	function cbd_logo( $class = '' ) {
		if ( function_exists( 'has_custom_logo' ) && has_custom_logo() ) {
			return '<div class="cbd-logo ' . esc_attr( $class ) . '">' . get_custom_logo() . '</div>';
		}
		return '<a class="cbd-logo cbd-logo--badge ' . esc_attr( $class ) . '" href="' . esc_url( home_url( '/' ) ) . '" aria-label="' . esc_attr( get_bloginfo( 'name' ) ) . ' home">'
			. '<span class="cbd-badge"><span class="cbd-badge__ring">Serving Ohio</span><span class="cbd-badge__num">30</span><span class="cbd-badge__name">Columbus<br>Bath Design</span></span></a>';
	}
}

if ( ! function_exists( 'cbd_estimate_form' ) ) {
	function cbd_estimate_form( $cbd, $id, $variant = 'light' ) {
		if ( ! empty( $cbd['form_shortcode'] ) ) {
			echo '<div class="cbd-form cbd-form--' . esc_attr( $variant ) . '">' . do_shortcode( $cbd['form_shortcode'] ) . '</div>';
			return;
		}
		$sent = isset( $_GET['cbd_sent'] ) ? sanitize_key( wp_unslash( $_GET['cbd_sent'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
		?>
		<form class="cbd-form cbd-form--<?php echo esc_attr( $variant ); ?>" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" method="post">
			<?php if ( '1' === $sent ) : ?>
				<p class="cbd-form__notice cbd-form__notice--ok" role="status">Thank you! Our team will contact you shortly.</p>
			<?php elseif ( '0' === $sent ) : ?>
				<p class="cbd-form__notice cbd-form__notice--err" role="alert">Please fill in the required fields and try again.</p>
			<?php endif; ?>
			<input type="hidden" name="action" value="cbd_estimate">
			<?php wp_nonce_field( 'cbd_estimate', 'cbd_nonce' ); ?>
			<div class="cbd-hp" aria-hidden="true"><label>Leave empty <input type="text" name="cbd_website" tabindex="-1" autocomplete="off"></label></div>
			<div class="cbd-form__row">
				<label class="cbd-field"><span>First Name *</span><input type="text" name="first_name" autocomplete="given-name" required></label>
				<label class="cbd-field"><span>Last Name *</span><input type="text" name="last_name" autocomplete="family-name" required></label>
			</div>
			<label class="cbd-field"><span>Email *</span><input type="email" name="email" autocomplete="email" required></label>
			<label class="cbd-field"><span>Phone</span><input type="tel" name="phone" autocomplete="tel"></label>
			<label class="cbd-field"><span>What can we help you with? *</span>
				<select name="service" required>
					<option>Bathroom Remodeling</option>
					<option>Kitchen Remodeling</option>
					<option>Vanities &amp; Cabinetry</option>
					<option>Quartz &amp; Stone</option>
					<option>Other</option>
				</select>
			</label>
			<label class="cbd-field"><span>Tell us about your project *</span><textarea name="message" rows="3" required></textarea></label>
			<div class="cbd-form__row">
				<label class="cbd-field"><span>Project Date</span><input type="date" name="project_date"></label>
				<label class="cbd-field"><span>Preferred Time</span>
					<select name="preferred_time">
						<option value="">Preferred Time</option>
						<option>Morning</option>
						<option>Afternoon</option>
						<option>Evening</option>
					</select>
				</label>
			</div>
			<input type="hidden" name="redirect" value="<?php echo esc_url( get_permalink() . '#' . $id ); ?>">
			<button type="submit" class="cbd-btn <?php echo 'blue' === $variant ? 'cbd-btn--white' : 'cbd-btn--primary'; ?>">Submit Request</button>
		</form>
		<?php
	}
}
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class( 'cbd-page' ); ?>>
<?php if ( function_exists( 'wp_body_open' ) ) { wp_body_open(); } ?>
<a class="cbd-skip" href="#cbd-main">Skip to content</a>

<!-- ===================== TOP BAR ===================== -->
<div class="cbd-topbar">
	<div class="cbd-container cbd-topbar__inner">
		<div class="cbd-topbar__contact">
			<a href="<?php echo esc_attr( $cbd['phone_href'] ); ?>"><?php echo cbd_icon( 'phone', 14 ); ?><?php echo esc_html( $cbd['phone'] ); ?></a>
			<span><?php echo cbd_icon( 'pin', 14 ); ?><?php echo esc_html( $cbd['address'] ); ?></span>
		</div>
		<div class="cbd-topbar__links">
			<a href="<?php echo esc_url( $cbd['review_url'] ); ?>">Write a Review</a>
			<span class="cbd-sep" aria-hidden="true">|</span>
			<a href="<?php echo esc_url( $cbd['payment_url'] ); ?>">Make a Payment</a>
			<ul class="cbd-social cbd-social--sm">
				<?php foreach ( $cbd['socials'] as $net => $url ) : ?>
					<li><a href="<?php echo esc_url( $url ); ?>" aria-label="<?php echo esc_attr( ucfirst( $net ) ); ?>" class="is-<?php echo esc_attr( $net ); ?>"><?php echo cbd_icon( $net, 13 ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</div>
	</div>
</div>

<!-- ===================== HERO + HEADER ===================== -->
<header class="cbd-hero" style="--cbd-hero-img:url('<?php echo esc_url( $cbd['hero']['image'] ); ?>')">
	<div class="cbd-nav-wrap">
		<div class="cbd-container cbd-nav">
			<?php echo cbd_logo( 'cbd-nav__logo' ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
			<button class="cbd-nav__toggle" aria-expanded="false" aria-controls="cbd-menu" aria-label="Open menu">
				<?php echo cbd_icon( 'menu', 24 ); ?>
			</button>
			<nav class="cbd-nav__menu" id="cbd-menu" aria-label="Primary">
				<?php
				if ( has_nav_menu( 'primary' ) ) {
					wp_nav_menu(
						array(
							'theme_location' => 'primary',
							'container'      => false,
							'menu_class'     => 'cbd-menu',
							'depth'          => 2,
						)
					);
				} else {
					?>
					<ul class="cbd-menu">
						<li class="current-menu-item"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Home</a></li>
						<li><a href="<?php echo esc_url( home_url( '/about/' ) ); ?>">About</a></li>
						<li class="menu-item-has-children"><a href="<?php echo esc_url( home_url( '/services/' ) ); ?>">Services</a>
							<ul class="sub-menu">
								<li><a href="<?php echo esc_url( home_url( '/bathroom-remodeling/' ) ); ?>">Bathroom Remodeling</a></li>
								<li><a href="<?php echo esc_url( home_url( '/kitchen-remodeling/' ) ); ?>">Kitchen Remodeling</a></li>
								<li><a href="<?php echo esc_url( home_url( '/vanities-cabinetry/' ) ); ?>">Vanities &amp; Cabinetry</a></li>
								<li><a href="<?php echo esc_url( home_url( '/quartz-stone/' ) ); ?>">Quartz &amp; Stone</a></li>
							</ul>
						</li>
						<li><a href="<?php echo esc_url( home_url( '/projects/' ) ); ?>">Projects</a></li>
						<li><a href="<?php echo esc_url( home_url( '/reviews/' ) ); ?>">Reviews</a></li>
						<li><a href="<?php echo esc_url( home_url( '/pricing/' ) ); ?>">Pricing</a></li>
						<li><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact</a></li>
					</ul>
					<?php
				}
				?>
				<a class="cbd-btn cbd-btn--primary cbd-nav__cta" href="<?php echo esc_url( $cbd['estimate'] ); ?>">Get a Free Estimate</a>
			</nav>
		</div>
	</div>

	<div class="cbd-container cbd-hero__grid">
		<div class="cbd-hero__copy">
			<h1><?php echo wp_kses_post( $cbd['hero']['title'] ); ?></h1>
			<p><?php echo esc_html( $cbd['hero']['text'] ); ?></p>
			<div class="cbd-btn-row">
				<a class="cbd-btn cbd-btn--white" href="#cbd-services">Our Services</a>
				<a class="cbd-btn cbd-btn--primary" href="#cbd-estimate-hero">Request Your Estimate</a>
			</div>
		</div>
		<div class="cbd-hero__form" id="cbd-estimate-hero">
			<h2 class="cbd-form-title">Get Your Free Itemized Estimate</h2>
			<?php cbd_estimate_form( $cbd, 'cbd-estimate-hero', 'light' ); ?>
		</div>
	</div>
</header>

<main id="cbd-main">

	<!-- ===================== SERVICES ===================== -->
	<section class="cbd-section cbd-services" id="cbd-services">
		<div class="cbd-container">
			<div class="cbd-head cbd-head--center">
				<p class="cbd-eyebrow"><?php echo wp_kses_post( $cbd['services_intro']['eyebrow'] ); ?></p>
				<h2><?php echo wp_kses_post( $cbd['services_intro']['title'] ); ?></h2>
				<p><?php echo wp_kses_post( $cbd['services_intro']['text'] ); ?></p>
			</div>

			<div class="cbd-services__primary">
				<?php foreach ( $cbd['primary_services'] as $s ) : ?>
					<article class="cbd-svc cbd-svc--lg">
						<img src="<?php echo esc_url( $s['image'] ); ?>" alt="" loading="lazy" decoding="async">
						<div class="cbd-svc__body">
							<span class="cbd-svc__icon"><?php echo cbd_icon( $s['icon'], 40 ); ?></span>
							<h3><?php echo esc_html( $s['title'] ); ?></h3>
							<p><?php echo esc_html( $s['text'] ); ?></p>
							<a class="cbd-btn cbd-btn--white cbd-btn--sm" href="<?php echo esc_url( $s['url'] ); ?>"><?php echo esc_html( $s['btn'] ); ?> <?php echo cbd_icon( 'arrow', 16 ); ?></a>
						</div>
					</article>
				<?php endforeach; ?>
			</div>

			<div class="cbd-services__secondary">
				<?php foreach ( $cbd['secondary_services'] as $s ) : ?>
					<a class="cbd-svc cbd-svc--sm" href="<?php echo esc_url( $s['url'] ); ?>">
						<img src="<?php echo esc_url( $s['image'] ); ?>" alt="" loading="lazy" decoding="async">
						<h3><?php echo wp_kses_post( $s['title'] ); ?></h3>
					</a>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- ===================== WHY CHOOSE ===================== -->
	<section class="cbd-section cbd-why">
		<div class="cbd-container">
			<div class="cbd-why__head">
				<h2><?php echo wp_kses_post( $cbd['why']['title_html'] ); ?></h2>
				<p><?php echo esc_html( $cbd['why']['text'] ); ?></p>
			</div>
			<div class="cbd-why__cards">
				<?php foreach ( $cbd['why']['cards'] as $c ) : ?>
					<article class="cbd-card">
						<img src="<?php echo esc_url( $c['image'] ); ?>" alt="" loading="lazy" decoding="async">
						<div class="cbd-card__body">
							<h3><?php echo esc_html( $c['title'] ); ?></h3>
							<p><?php echo esc_html( $c['text'] ); ?></p>
							<a class="cbd-btn cbd-btn--primary" href="<?php echo esc_url( $c['url'] ); ?>"><?php echo esc_html( $c['btn'] ); ?></a>
						</div>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- ===================== TRUSTED EXPERTS ===================== -->
	<section class="cbd-section cbd-experts">
		<div class="cbd-container cbd-experts__grid">
			<div class="cbd-experts__media">
				<img src="<?php echo esc_url( $cbd['experts']['image'] ); ?>" alt="Columbus Bath Design showroom" loading="lazy" decoding="async">
			</div>
			<div class="cbd-experts__copy">
				<h2><?php echo wp_kses_post( $cbd['experts']['title'] ); ?></h2>
				<p><?php echo esc_html( $cbd['experts']['text'] ); ?></p>
				<ul class="cbd-checklist">
					<?php foreach ( $cbd['experts']['items'] as $item ) : ?>
						<li>
							<span class="cbd-check"><?php echo cbd_icon( 'check', 14 ); ?></span>
							<div><strong><?php echo esc_html( $item[0] ); ?></strong><span><?php echo esc_html( $item[1] ); ?></span></div>
						</li>
					<?php endforeach; ?>
				</ul>
				<div class="cbd-btn-row">
					<a class="cbd-btn cbd-btn--primary" href="<?php echo esc_url( $cbd['estimate'] ); ?>">Get a Free Estimate</a>
					<a class="cbd-btn cbd-btn--outline" href="<?php echo esc_url( $cbd['portfolio'] ); ?>">View Our Project Portfolio</a>
				</div>
			</div>
		</div>
	</section>

	<!-- ===================== BRANDS ===================== -->
	<section class="cbd-brands" aria-label="Brands we trust">
		<div class="cbd-container cbd-brands__inner">
			<div class="cbd-brands__label">
				<strong>Brands We Trust</strong>
				<a href="<?php echo esc_url( home_url( '/brands/' ) ); ?>">View All Brands <?php echo cbd_icon( 'arrow', 14 ); ?></a>
			</div>
			<ul class="cbd-brands__list">
				<?php foreach ( $cbd['brands'] as $b ) : ?>
					<li class="cbd-brand cbd-brand--<?php echo esc_attr( sanitize_title( $b ) ); ?>"><?php echo esc_html( $b ); ?></li>
				<?php endforeach; ?>
			</ul>
		</div>
	</section>

	<!-- ===================== SERVICE AREAS ===================== -->
	<section class="cbd-section cbd-areas">
		<div class="cbd-container">
			<div class="cbd-areas__box">
				<div class="cbd-areas__copy">
					<h2>Serving Columbus and <span>Nearby Communities</span></h2>
					<p>We’re proud to serve homeowners throughout Columbus, OH, including Dublin, Worthington, Westerville, Upper Arlington, New Albany, Hilliard, Gahanna, and surrounding Central Ohio communities.</p>
					<a class="cbd-link" href="<?php echo esc_url( home_url( '/service-areas/' ) ); ?>">View All Service Areas <?php echo cbd_icon( 'arrow', 14 ); ?></a>
				</div>
				<ul class="cbd-areas__list">
					<?php foreach ( $cbd['areas'] as $city => $subs ) : ?>
						<li>
							<?php if ( $subs ) : ?>
								<details class="cbd-chip">
									<summary><?php echo esc_html( $city ); ?> <?php echo cbd_icon( 'chevron', 14 ); ?></summary>
									<ul>
										<?php foreach ( $subs as $sub ) : ?>
											<li><a href="<?php echo esc_url( home_url( '/service-areas/' . sanitize_title( $sub ) . '/' ) ); ?>"><?php echo esc_html( $sub ); ?></a></li>
										<?php endforeach; ?>
									</ul>
								</details>
							<?php else : ?>
								<a class="cbd-chip" href="<?php echo esc_url( home_url( '/service-areas/' . sanitize_title( $city ) . '/' ) ); ?>"><?php echo esc_html( $city ); ?> <?php echo cbd_icon( 'chevron', 14 ); ?></a>
							<?php endif; ?>
						</li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
	</section>

	<!-- ===================== FORM + FAQ ===================== -->
	<section class="cbd-section cbd-faqform">
		<div class="cbd-container cbd-faqform__grid">
			<div class="cbd-faqform__form" id="cbd-estimate">
				<h2 class="cbd-form-title">Get Your Free Itemized Estimate</h2>
				<?php cbd_estimate_form( $cbd, 'cbd-estimate', 'blue' ); ?>
			</div>
			<div class="cbd-faq">
				<h2>Remodeling FAQs</h2>
				<p>Find answers to common questions about our bathroom and kitchen remodeling services in Columbus.</p>
				<div class="cbd-faq__list">
					<?php foreach ( $cbd['faqs'] as $f ) : ?>
						<details class="cbd-faq__item">
							<summary><?php echo esc_html( $f[0] ); ?> <?php echo cbd_icon( 'chevron', 16 ); ?></summary>
							<div class="cbd-faq__answer"><p><?php echo esc_html( $f[1] ); ?></p></div>
						</details>
					<?php endforeach; ?>
				</div>
				<a class="cbd-link" href="<?php echo esc_url( home_url( '/faqs/' ) ); ?>">View All FAQs <?php echo cbd_icon( 'arrow', 14 ); ?></a>
			</div>
		</div>
	</section>

	<!-- ===================== INSTAGRAM ===================== -->
	<section class="cbd-insta" aria-label="Instagram">
		<div class="cbd-container">
			<div class="cbd-insta__head">
				<p>Explore Columbus Bath Design on Instagram for ideas and inspiration!</p>
				<a href="<?php echo esc_url( $cbd['instagram'] ); ?>" target="_blank" rel="noopener"><?php echo cbd_icon( 'instagram', 18 ); ?> <?php echo esc_html( $cbd['instagram_handle'] ); ?></a>
			</div>
			<ul class="cbd-insta__grid">
				<?php foreach ( $cbd['instagram_images'] as $img ) : ?>
					<li><a href="<?php echo esc_url( $cbd['instagram'] ); ?>" target="_blank" rel="noopener" aria-label="View on Instagram"><img src="<?php echo esc_url( $img ); ?>" alt="" loading="lazy" decoding="async"></a></li>
				<?php endforeach; ?>
			</ul>
		</div>
	</section>

	<!-- ===================== REVIEWS ===================== -->
	<section class="cbd-section cbd-reviews">
		<div class="cbd-container">
			<div class="cbd-head cbd-head--center">
				<?php echo cbd_stars( 5, 26 ); // phpcs:ignore WordPress.Security.EscapeOutput ?>
				<h2>Why Homeowners Love Working <span>with Columbus Bath Design</span></h2>
				<p>See why homeowners across Columbus trust Columbus Bath Design for their bathroom and kitchen remodeling projects. Our commitment to quality, communication, and a seamless experience shows in every review.</p>
			</div>
			<div class="cbd-reviews__grid">
				<?php foreach ( $cbd['reviews'] as $r ) : ?>
					<figure class="cbd-review">
						<span class="cbd-review__src is-<?php echo esc_attr( $r['source'] ); ?>" title="<?php echo esc_attr( ucfirst( $r['source'] ) ); ?> review"><?php echo cbd_icon( $r['source'], 18 ); ?></span>
						<div>
							<figcaption><strong><?php echo esc_html( $r['name'] ); ?></strong><?php echo cbd_stars( 5, 13 ); // phpcs:ignore ?></figcaption>
							<blockquote>“<?php echo esc_html( $r['text'] ); ?>”</blockquote>
						</div>
					</figure>
				<?php endforeach; ?>
			</div>
		</div>
	</section>

	<!-- ===================== CTA BAND ===================== -->
	<section class="cbd-cta">
		<div class="cbd-container cbd-cta__inner">
			<div>
				<h2>Get Your Free Bathroom or Kitchen Remodeling Estimate in Columbus, Ohio</h2>
				<p>Ready to transform your bathroom, remodel your kitchen, or both? Contact Columbus Bath Design today for a free, itemized estimate and see how we can bring your vision to life.</p>
			</div>
			<div class="cbd-btn-row">
				<a class="cbd-btn cbd-btn--white" href="<?php echo esc_url( $cbd['portfolio'] ); ?>">View Our Project Portfolio</a>
				<a class="cbd-btn cbd-btn--ghost" href="<?php echo esc_url( $cbd['estimate'] ); ?>">Get a Free Estimate</a>
			</div>
		</div>
	</section>

</main>

<!-- ===================== FOOTER ===================== -->
<footer class="cbd-footer">
	<div class="cbd-container">
		<div class="cbd-footer__top">
			<?php echo cbd_logo( 'cbd-footer__logo' ); // phpcs:ignore ?>
			<h2>Bathroom &amp; Kitchen Design With You in Mind</h2>
			<ul class="cbd-assoc">
				<?php foreach ( $cbd['associations'] as $a ) : ?>
					<li><?php echo esc_html( $a ); ?></li>
				<?php endforeach; ?>
			</ul>
		</div>
		<div class="cbd-footer__cols">
			<?php foreach ( $cbd['footer_cols'] as $heading => $links ) : ?>
				<div>
					<h3><?php echo esc_html( $heading ); ?></h3>
					<ul>
						<?php foreach ( $links as $label => $url ) : ?>
							<li><a href="<?php echo esc_url( $url ); ?>"><?php echo wp_kses_post( $label ); ?></a></li>
						<?php endforeach; ?>
					</ul>
				</div>
			<?php endforeach; ?>
			<div>
				<h3>Contact Us</h3>
				<ul class="cbd-footer__contact">
					<li><a href="<?php echo esc_attr( $cbd['phone_href'] ); ?>"><?php echo cbd_icon( 'phone', 14 ); ?> <?php echo esc_html( $cbd['phone'] ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php echo cbd_icon( 'mail', 14 ); ?> Email Our Team</a></li>
					<li><span><?php echo cbd_icon( 'pin', 14 ); ?> <?php echo esc_html( $cbd['address'] ); ?></span></li>
				</ul>
				<h3 class="cbd-footer__follow">Follow Us</h3>
				<ul class="cbd-social">
					<?php foreach ( array( 'facebook', 'instagram', 'pinterest', 'houzz' ) as $net ) : ?>
						<li><a href="<?php echo esc_url( $cbd['socials'][ $net ] ); ?>" aria-label="<?php echo esc_attr( ucfirst( $net ) ); ?>"><?php echo cbd_icon( $net, 14 ); ?></a></li>
					<?php endforeach; ?>
				</ul>
			</div>
		</div>
		<div class="cbd-footer__bottom">
			<p>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php bloginfo( 'name' ); ?>. All rights reserved.</p>
			<?php if ( function_exists( 'get_privacy_policy_url' ) && get_privacy_policy_url() ) : ?>
				<a href="<?php echo esc_url( get_privacy_policy_url() ); ?>">Privacy Policy</a>
			<?php endif; ?>
		</div>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
