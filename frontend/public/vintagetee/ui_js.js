(function($) {
    jQuery.fn.customStickyBox = function(options) {
        // Set default configuration and extend it with given options
        var defaults = {
            notStickyBreakpoint: 991, // From this point on and below, boxes are not sticky
            spaceTop: 20, // Space between window top and boxes
            stoppper: false, // False or elements which stop the boxes (jQuery selektor e.g. '#footer' or '.sticky-box-stopper')
            stopperSpace: 20 // Space between stopper elements and boxes
        };
        var config = $.extend(defaults, options);
        var tools_toolbar_wrapper = $('.tools_toolbar');
        var design_options_wrapper = $('.design_options_wrapper');
        var mobile_sticky_thumb = $('.product-gallery-sticky');
        var edit_design = $('.edit_design');
        var mobileStickyBoxHeight = 377; // Default height for mobile sticky box
        function calculateMobileStickyHeight() {
            if ($(window).innerWidth() <= config.notStickyBreakpoint) {
                if ($(".daddystyleUploadContainer").length) {
                    mobileStickyBoxHeight = $('.product-gallery-sticky').outerHeight(true);
                } else {
                    mobileStickyBoxHeight = $('.product-gallery-sticky').outerHeight(true);
                }
            }
        }

        if ($(window).innerWidth() <= config.notStickyBreakpoint) {
            //var mobileStickyBoxHeight = $('.product-gallery-sticky').outerHeight();
            //var mobile_sticky_thumb = $('.mobile_sticky_thumb');            
            var mobile_sticky_thumb = $('.product-gallery-sticky');
            var mobileStickyBoxHeight2 = $('#sticky_product_info_mobile');
            if ($(".daddystyleUploadContainer").length) {
                $(window).on('load resize orientationchange', calculateMobileStickyHeight);
            } else {
                calculateMobileStickyHeight();
            }
            //return this;
            config.spaceTop = -31;
        }
        /*
        if ($(window).innerWidth() >= config.notStickyBreakpoint) {
           var mobileStickyBoxHeight = $('.product_preview').outerHeight();
           var mobileStickyBoxHeight2 = $('.tools_toolbar');            
           //return this;
           config.spaceTop = -63;            
        }*/
        // Get stopper (if set in options)
        var stopper;
        if (config.stopper !== false) {
            stopper = $(config.stopper).first();
        }
        // Make every element of the collection sticky
        return this.each(function() {
            // Get current element
            var box = $(this);
            // Save box style (for resetting box)
            box.initialStyle = box.attr('style');
            // Save box previous element and parent (for resetting box)
            box.parentElement = box.parent();
            // Set box already stopped flag (will be set to true when box is already below stopper element)
            box.alreadyStopped = false;
            // Set box properties and assign resize listener
            setBoxProperties(box);
            $(window).on('resize', function() {
                setBoxProperties(box);
                setBoxPosition(box);
            });
            // Set box position and assign scroll listener
            setBoxPosition(box);

            $(window).on('scroll', function() {
                setBoxPosition(box);
                //tools_toolbar_wrapper.css({top: -63,position: 'relative'});             
            });
        });
        /*Sets properties of a given box based on the values when the box is not fixed*/
        function setBoxProperties(box) {
            // Reset box
            resetBox(box);
            // Get values
            var offsetTop = box.offset().top;
            var offsetLeft = box.offset().left;
            var boxSizing = box.css('box-sizing');
            var width;
            if (boxSizing == 'border-box') {
                width = box.outerWidth();
            } else {
                width = box.width();
            }
            // Set box properties
            box.intialOffsetTop = offsetTop;
            box.intialOffsetLeft = offsetLeft;
            box.initialWidth = width;
        }
        /**Positions a given box according to scroll level*/

        function setBoxPosition(box) {
            // Check if box should be sticky or stopped
            if (!box.alreadyStopped && (($(window).scrollTop() >= box.intialOffsetTop - config.spaceTop) || (box.stopPosition !== undefined && $(window).scrollTop() >= box.stopPosition))) {
                // Set box parent container position relative
                // @todo: reset when box is not sticky anymore
                box.parentElement.css({
                    position: 'relative'
                });
                // Set css values for fixed state
                var position = 'fixed';
                var top = config.spaceTop;
                // Check if box should be stopped and set css styles accordingly
                tools_toolbar_wrapper.css({
                    top: -80,
                    position: 'relative'
                });
                design_options_wrapper.css({
                    top: 75,
                    position: 'absolute'
                });
                if (box.stopPosition !== undefined && $(window).scrollTop() >= box.stopPosition) {
                    if ($(window).innerWidth() > config.notStickyBreakpoint) {
                        // console.log("done");
                        position = 'absolute';
                        top = box.stopPosition + config.spaceTop - box.parentElement.offset().top;
                        //tools_toolbar_wrapper.css({top: box.stopPosition + config.spaceTop - box.parentElement.offset().top});      
                        tools_toolbar_wrapper.css({
                            top: 1,
                            position: 'relative'
                        });
                        design_options_wrapper.css({
                            top: 5,
                            position: 'absolute'
                        });
                    } else {
                        //console.log("mobile scrolling reached done");
                        position = 'absolute';
                        top = config.spaceTop;
                        tools_toolbar_wrapper.css({
                            top: 2,
                            position: 'relative'
                        });
                        design_options_wrapper.css({
                            top: 5,
                            position: 'absolute'
                        });
                        mobile_sticky_thumb.css({
                            top: 0,
                            position: 'absolute'
                        });

                    }
                }
                // Apply css styles
                box.css({
                    position: position,
                    top: top,
                    marginTop: 0,
                    width: box.initialWidth,

                });
                if ($(window).innerWidth() <= config.notStickyBreakpoint && mobileStickyBoxHeight > 0) {
                    // console.log('mobile Final Height:' + mobileStickyBoxHeight);
                    $('#sticky_product_info_mobile').css({
                        paddingTop: (mobileStickyBoxHeight) + 'px'
                    });
                    //console.log('mobile 2');
                    mobile_sticky_thumb.css({
                        top: -33,
                        zIndex: 100,
                        left: 0,
                        right: 0
                    });
                    tools_toolbar_wrapper.css({
                        top: -44,
                        position: 'relative',
                        zIndex: 1
                    });
                    design_options_wrapper.css({
                        top: 37,
                        position: 'absolute'
                    });
                    //edit_design.css({top: 37,position: 'relative'});

                }
            } else {
                resetBox(box);

            }
        }
        /**Resets a box to the state before it was sticky*/
        function resetBox(box) {
            if ($(window).innerWidth() <= config.notStickyBreakpoint) {
                var mobileStickyBoxHeight2 = $('#sticky_product_info_mobile');
                mobileStickyBoxHeight2.css({
                    paddingTop: 0,
                });
                //alert("scroll");
                mobile_sticky_thumb.css({
                    top: 0,
                    position: 'relative'
                });
                design_options_wrapper.css({
                    top: 5,
                    position: 'absolute'
                });
                //edit_design.css({top: 5,position: 'absolute'});
            } else {
                tools_toolbar_wrapper.css({
                    top: 4,
                    position: 'relative',
                });
                design_options_wrapper.css({
                    top: 5,
                    position: 'absolute'
                });
            }
            // Reset initial style or remove style-attribute completly
            if (box.initialStyle !== undefined) {
                box.attr('style', box.initialStyle);
            } else {
                box.removeAttr('style');
            }
            // Set box stop position (or set already stopped flag)
            if (config.stopper !== false && stopper.length > 0) {
                var stopperTop = stopper.offset().top;
                if (stopperTop > box.offset().top + box.outerHeight() + config.stopperSpace) {
                    box.alreadyStopped = false;
                    box.stopPosition = stopperTop - (config.spaceTop + box.outerHeight() + config.stopperSpace);
                } else {
                    box.alreadyStopped = true;
                }
            }
        }
    };
})(jQuery);
$(document).ready(function() {
    if ($(window).width() > 991) {
        // console.log("desktop1");
        $('.product-gallery-sticky').customStickyBox({
            stopper: '.footer_stop'
        });
    } else {
        //  console.log("mobile1");
        $('.product-gallery-sticky').customStickyBox({
            stopper: '#main-product'
        });
    }
});

$(document).ready(function() {
    $("#showTools").click(function() {
        // alert("showTools clicked");
        $(this).hide();
        $("#hideTools").css("display", "block");
        $(".tools_toolbar_list").css("display", "grid");
        $(".tools_toolbar_inner_wrap").css("justify-content", "center");
        $(".tools_toolbar_inner_wrap").css("background-color", "rgba(0,0,0,.2)");
        $(".tools_toolbar_inner_wrap").css("border-radius", "5px");
        $(".tools_toolbar_inner_wrap").css("padding", "5px 0px");

    });

    $("#hideTools").click(function() {
        $(this).hide();
        // alert("hideTools clicked");
        $(".tools_toolbar_list").css("display", "none");
        $("#showTools").css("display", "block");
        $(".tools_toolbar_inner_wrap").css("justify-content", "left");
        $(".tools_toolbar_inner_wrap").css("background-color", "transparent");
    });
});