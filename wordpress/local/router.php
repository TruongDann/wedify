<?php
// Cho `php -S`: file có thật thì trả thẳng, còn lại đi qua index.php như Apache / nginx
$site = __DIR__ . '/site';
$path = parse_url( $_SERVER['REQUEST_URI'], PHP_URL_PATH );
if ( '/' !== $path && is_file( $site . $path ) ) {
	return false;
}
$index = is_dir( $site . $path ) && '/' !== $path && is_file( rtrim( $site . $path, '/' ) . '/index.php' ) ? rtrim( $path, '/' ) . '/index.php' : '/index.php';
$_SERVER['SCRIPT_NAME']     = $index;
$_SERVER['PHP_SELF']        = $index;
$_SERVER['SCRIPT_FILENAME'] = $site . $index;
unset( $_SERVER['PATH_INFO'], $_SERVER['ORIG_PATH_INFO'] );
chdir( dirname( $site . $index ) );
require $site . $index;
