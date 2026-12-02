<?php
/**
 * Columbus Bath Design – page template support.
 *
 * Add to your (child) theme's functions.php:
 *     require_once get_stylesheet_directory() . '/cbd-functions.php';
 *
 * @package CBD
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CBD_VERSION', '1.0.0' );

/**
 * Register the primary menu location (skipped if the theme already has one).
 */
add_action(
	'after_setup_theme',
	function () {
		$locations = get_registered_nav_menus();
		if ( ! isset( $locations['primary'] ) ) {
			register_nav_menus( array( 'primary' => __( 'Primary Menu', 'cbd' ) ) );
		}
		add_theme_support( 'custom-logo', array( 'height' => 120, 'width' => 120, 'flex-width' => true ) );
	}
);

/**
 * Load fonts, CSS and JS only on pages using the template.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! is_page_template( 'template-cbd-home.php' ) ) {
			return;
		}
		$base = get_stylesheet_directory_uri() . '/cbd-assets';

		wp_enqueue_style( 'cbd-fonts', 'https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800&family=Inter:wght@400;500;600&display=swap', array(), null );
		wp_enqueue_style( 'cbd-home', $base . '/cbd-home.css', array( 'cbd-fonts' ), CBD_VERSION );
		wp_enqueue_script( 'cbd-home', $base . '/cbd-home.js', array(), CBD_VERSION, true );
	},
	20
);

/**
 * Strip the parent theme's stylesheet on this template so it can't fight the
 * layout. Remove this block if you want theme styles to apply.
 */
add_action(
	'wp_enqueue_scripts',
	function () {
		if ( ! is_page_template( 'template-cbd-home.php' ) ) {
			return;
		}
		foreach ( wp_styles()->queue as $handle ) {
			if ( 0 === strpos( $handle, 'cbd-' ) ) {
				continue;
			}
			$src = isset( wp_styles()->registered[ $handle ] ) ? (string) wp_styles()->registered[ $handle ]->src : '';
			if ( false !== strpos( $src, '/themes/' ) ) {
				wp_dequeue_style( $handle );
			}
		}
	},
	100
);

/**
 * Built-in estimate form handler (used when no form shortcode is set).
 */
function cbd_handle_estimate() {
	$redirect = isset( $_POST['redirect'] ) ? esc_url_raw( wp_unslash( $_POST['redirect'] ) ) : home_url( '/' );
	$redirect = wp_validate_redirect( $redirect, home_url( '/' ) );
	$fail     = function () use ( $redirect ) {
		wp_safe_redirect( add_query_arg( 'cbd_sent', '0', strtok( $redirect, '#' ) ) . '#' . (string) wp_parse_url( $redirect, PHP_URL_FRAGMENT ) );
		exit;
	};

	if ( ! isset( $_POST['cbd_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cbd_nonce'] ) ), 'cbd_estimate' ) ) {
		$fail();
	}
	// Honeypot: bots fill hidden fields.
	if ( ! empty( $_POST['cbd_website'] ) ) {
		wp_safe_redirect( $redirect );
		exit;
	}

	$fields = array(
		'first_name'     => 'sanitize_text_field',
		'last_name'      => 'sanitize_text_field',
		'email'          => 'sanitize_email',
		'phone'          => 'sanitize_text_field',
		'service'        => 'sanitize_text_field',
		'message'        => 'sanitize_textarea_field',
		'project_date'   => 'sanitize_text_field',
		'preferred_time' => 'sanitize_text_field',
	);
	$data = array();
	foreach ( $fields as $key => $cb ) {
		$data[ $key ] = isset( $_POST[ $key ] ) ? call_user_func( $cb, wp_unslash( $_POST[ $key ] ) ) : '';
	}

	if ( ! $data['first_name'] || ! $data['last_name'] || ! is_email( $data['email'] ) || ! $data['message'] ) {
		$fail();
	}

	$to      = apply_filters( 'cbd_estimate_recipient', get_option( 'admin_email' ) );
	$subject = sprintf( 'New estimate request: %s %s (%s)', $data['first_name'], $data['last_name'], $data['service'] );
	$body    = '';
	foreach ( $data as $k => $v ) {
		$body .= ucwords( str_replace( '_', ' ', $k ) ) . ': ' . $v . "\n";
	}
	$headers = array( 'Reply-To: ' . $data['first_name'] . ' ' . $data['last_name'] . ' <' . $data['email'] . '>' );

	$sent = wp_mail( $to, $subject, $body, $headers );
	do_action( 'cbd_estimate_submitted', $data, $sent );

	$frag = (string) wp_parse_url( $redirect, PHP_URL_FRAGMENT );
	wp_safe_redirect( add_query_arg( 'cbd_sent', $sent ? '1' : '0', strtok( $redirect, '#' ) ) . ( $frag ? '#' . $frag : '' ) );
	exit;
}
add_action( 'admin_post_nopriv_cbd_estimate', 'cbd_handle_estimate' );
add_action( 'admin_post_cbd_estimate', 'cbd_handle_estimate' );
