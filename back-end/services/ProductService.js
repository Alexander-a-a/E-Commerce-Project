class ProductService {
    constructor(db) {
        this.Products = db.Products;
    }


    async create(name, price, description, image, brandId, categoryId) {

        const nameNorm = (name || '').trim();
        const priceNorm = (price || '').trim();
        const descriptionNorm = (description || '').trim();
        const imageNorm = (image || '').trim();
        const brandIdNorm =Number(brandId);
        const categoryIdNorm = Number(categoryId);

        if (!nameNorm) {
            const err = new Error('Name is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!descriptionNorm) {
            const err = new Error('Description is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!priceNorm) {
            const err = new Error('Price is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!imageNorm) {
            const err = new Error('Image is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        const priceNumber = parseFloat(priceNorm);

        if (Number.isNaN(priceNumber)) {
            const err = new Error('Price must be a number'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (priceNumber <= 0) {
            const err = new Error('Price must be more than 0'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!brandIdNorm) {
            const err = new Error('BrandId is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!categoryIdNorm) {
            const err = new Error('CategoryId is required'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!Number.isInteger(brandIdNorm) || brandIdNorm <= 0) {
            const err = new Error('BrandId must be a positive integer'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }

        if (!Number.isInteger(categoryIdNorm) || categoryIdNorm <= 0) {
            const err = new Error('CategoryId must be a positive integer'); 
            err.httpStatus = 400; 
            err.code = 'APP_BAD_REQUEST'; 
            throw err;
        }




        try {
            const newProduct = await this.Products.create({
                name: nameNorm,
                price: priceNumber,
                description: descriptionNorm,
                image: imageNorm,
                brandId: brandIdNorm,
                categoryId: categoryIdNorm

            });

            return newProduct;
            
        } catch (err) {
            err.httpStatus = err.httpStatus || 500;
            err.code = err.code || 'APP_INTERNAL';
            throw err;
        }
    }
}