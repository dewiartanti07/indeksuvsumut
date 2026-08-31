document.addEventListener("DOMContentLoaded", () => {

    console.log("UV Index Sumatera Utara berhasil dimuat.");

});

/* =========================================================
   MOBILE NAVBAR
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    const mobileMenuButton =
        document.getElementById("mobile-menu-button");

    const mainNav =
        document.querySelector(".main-nav");


    /* -----------------------------------------------------
       BUKA / TUTUP MENU MOBILE
    ----------------------------------------------------- */

    if (mobileMenuButton && mainNav) {

        mobileMenuButton.addEventListener(
            "click",
            function () {

                const isOpen =
                    mainNav.classList.toggle(
                        "mobile-open"
                    );


                /* Ubah icon ☰ menjadi ✕ */

                if (isOpen) {

                    mobileMenuButton.textContent = "✕";

                    mobileMenuButton.setAttribute(
                        "aria-expanded",
                        "true"
                    );

                    mobileMenuButton.setAttribute(
                        "aria-label",
                        "Tutup menu"
                    );

                } else {

                    mobileMenuButton.textContent = "☰";

                    mobileMenuButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                    mobileMenuButton.setAttribute(
                        "aria-label",
                        "Buka menu"
                    );

                }

            }
        );

    }


    /* -----------------------------------------------------
       DROPDOWN MOBILE
    ----------------------------------------------------- */

    const dropdowns =
        document.querySelectorAll(
            ".nav-dropdown"
        );


    dropdowns.forEach(function (dropdown) {

        const toggle =
            dropdown.querySelector(
                ".dropdown-toggle"
            );


        if (!toggle) {
            return;
        }


        toggle.addEventListener(
            "click",
            function (event) {

                /*
                 * Hanya gunakan sistem dropdown
                 * ini ketika layar mobile.
                 */

                if (
                    window.innerWidth <= 760
                ) {

                    event.preventDefault();

                    dropdown.classList.toggle(
                        "mobile-dropdown-open"
                    );

                }

            }
        );

    });


    /* -----------------------------------------------------
       KLIK LINK → TUTUP MENU MOBILE
    ----------------------------------------------------- */

    const navLinks =
        document.querySelectorAll(
            ".main-nav a"
        );


    navLinks.forEach(function (link) {

        link.addEventListener(
            "click",
            function () {

                if (
                    window.innerWidth <= 760
                ) {

                    if (mainNav) {

                        mainNav.classList.remove(
                            "mobile-open"
                        );

                    }


                    if (mobileMenuButton) {

                        mobileMenuButton.textContent =
                            "☰";

                        mobileMenuButton.setAttribute(
                            "aria-expanded",
                            "false"
                        );

                        mobileMenuButton.setAttribute(
                            "aria-label",
                            "Buka menu"
                        );

                    }

                }

            }
        );

    });


    /* -----------------------------------------------------
       JIKA KEMBALI KE DESKTOP
       RESET MENU MOBILE
    ----------------------------------------------------- */

    window.addEventListener(
        "resize",
        function () {

            if (
                window.innerWidth > 760
            ) {

                if (mainNav) {

                    mainNav.classList.remove(
                        "mobile-open"
                    );

                }


                dropdowns.forEach(
                    function (dropdown) {

                        dropdown.classList.remove(
                            "mobile-dropdown-open"
                        );

                    }
                );


                if (mobileMenuButton) {

                    mobileMenuButton.textContent =
                        "☰";

                    mobileMenuButton.setAttribute(
                        "aria-expanded",
                        "false"
                    );

                    mobileMenuButton.setAttribute(
                        "aria-label",
                        "Buka menu"
                    );

                }

            }

        }
    );

});
