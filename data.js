
/*
    MR. ANDREW'S COOKIES
    PRODUCT DATABASE

    To add another product, copy one product object
    and add it to the products array.

    Pricing tiers:
    qty: Number of items in the pack
    price: Total price of that pack

    Example:
    1 item = $3.99
    3 pack = $9.99

    Buying 4 items = $9.99 + $3.99
    Buying 6 items = $19.98
*/

const products = [

    {
        id: "chocolate-chip",
        name: "Chocolate Chip Cookies",
        category: "Cookies",
        description: "Classic, soft-baked cookies loaded with rich chocolate chips.",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRZG71_hcLW5CvhrQ0D1EggTFxTmxaX8PN5RCPAmvVAeQ&s=10",

        priceTiers: [
            { qty: 1, price: 3.99 },
            { qty: 3, price: 9.99 },
            { qty: 6, price: 18.99 }
        ],

        badge: "BEST SELLER",
        featured: true
    },

    {
        id: "brownies",
        name: "Fudgy Brownies",
        category: "Brownies",
        description: "Rich, chocolatey brownies with a soft center and a deliciously fudgy texture.",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQW0VIwgqEJXi75tbhiJuv9ojkorDTmGvXn3Ml29AvQA&s=10",

        priceTiers: [
            { qty: 1, price: 4.49 },
            { qty: 3, price: 11.99 },
            { qty: 6, price: 22.99 }
        ],

        badge: "CHOCOLATE LOVERS",
        featured: true
    },

    {
        id: "sugar-cookies",
        name: "Classic Sugar Cookies",
        category: "Cookies",
        description: "Soft, buttery sugar cookies with just the right amount of sweetness.",
        image: "",

        priceTiers: [
            { qty: 1, price: 2.99 },
            { qty: 3, price: 7.99 },
            { qty: 6, price: 14.99 }
        ],

        badge: "",
        featured: false
    },

    {
        id: "vanilla-cupcakes",
        name: "Vanilla Cupcakes",
        category: "Cupcakes",
        description: "Fluffy vanilla cupcakes topped with smooth, creamy frosting.",
        image: "",

        priceTiers: [
            { qty: 1, price: 3.49 },
            { qty: 3, price: 8.99 },
            { qty: 6, price: 16.99 }
        ],

        badge: "CUSTOMER FAVORITE",
        featured: true
    }

];
