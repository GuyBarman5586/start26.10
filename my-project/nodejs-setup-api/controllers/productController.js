const Product = require('../models/Product');

/**
 * Error Response Handler
 * @param {Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {Error} error - Error object
 */
const handleError = (res, statusCode, message, error) => {
    return res.status(statusCode).json({
        success: false,
        message,
        error: error.message
    });
};

/**
 * Success Response Handler
 * @param {Response} res - Express response object
 * @param {number} statusCode - HTTP status code
 * @param {any} data - Response data
 * @param {string} [message] - Optional success message
 */
const handleSuccess = (res, statusCode, data, message = null) => {
    const response = {
        success: true,
        ...(message && { message }),
        ...(Array.isArray(data) && { count: data.length }),
        data
    };
    return res.status(statusCode).json(response);
};

/**
 * Get all products with filtering, sorting, and pagination
 * @route GET /api/v1/products
 * @param {Object} req.query
 * @param {string} [req.query.category] - Filter by category
 * @param {number} [req.query.minPrice] - Minimum price filter
 * @param {number} [req.query.maxPrice] - Maximum price filter
 * @param {string} [req.query.sortBy] - Sort field:order (e.g., "price:desc")
 * @param {number} [req.query.limit=10] - Results per page
 * @param {number} [req.query.page=1] - Page number
 */
exports.getAllProducts = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, sortBy, limit = 10, page = 1 } = req.query;
        let query = { isActive: true };
        
        // Apply filters
        if (category) query.category = category;
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Build sort object
        let sort = {};
        if (sortBy) {
            const [field, order] = sortBy.split(':');
            sort[field] = order === 'desc' ? -1 : 1;
        } else {
            sort = { createdAt: -1 };
        }

        const skip = (Number(page) - 1) * Number(limit);
        
        const products = await Product.find(query)
            .sort(sort)
            .limit(Number(limit))
            .skip(skip);
            
        const total = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            count: products.length,
            total,
            page: Number(page),
            totalPages: Math.ceil(total / Number(limit)),
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching products',
            error: error.message
        });
    }
};

// Get single product
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching product',
            error: error.message
        });
    }
};

// Create new product
exports.createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body);
        
        res.status(201).json({
            success: true,
            data: product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating product',
            error: error.message
        });
    }
};




/**
 * Update a product by ID
 * @route PUT /api/v1/products/:id
 * @param {string} req.params.id - Product ID
 * @param {Object} req.body - Updated product data
 */
exports.updateProduct = async (req, res) => {
    try {
        const allowedUpdates = ['name', 'description', 'price', 'category', 'stock', 'imageUrl', 'isActive'];
        const updates = Object.keys(req.body)
            .filter(key => allowedUpdates.includes(key))
            .reduce((obj, key) => {
                obj[key] = req.body[key];
                return obj;
            }, {});

        // Add automatic timestamp
        updates.updatedAt = Date.now();

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return handleError(res, 404, 'Product not found', new Error('Product not found'));
        }

        return handleSuccess(res, 200, product);
    } catch (error) {
        return handleError(res, 400, 'Error updating product', error);
    }
};
    products[index] = updated;



/**
 * Soft delete a product by setting isActive to false
 * @route DELETE /api/v1/products/:id
 * @param {string} req.params.id - Product ID
 */
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return handleError(res, 404, 'Product not found', new Error('Product not found'));
        }

        return handleSuccess(res, 200, null, 'Product successfully deleted');
    } catch (error) {
        return handleError(res, 500, 'Error deleting product', error);
    }
};

/**
 * Permanently delete a product (Admin only)
 * @route DELETE /api/v1/products/:id/permanent
 * @param {string} req.params.id - Product ID
 * @requires admin
 */
exports.hardDeleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return handleError(res, 404, 'Product not found', new Error('Product not found'));
        }

        return handleSuccess(res, 200, null, 'Product permanently deleted');
    } catch (error) {
        return handleError(res, 500, 'Error deleting product', error);
    }
};

/**
 * Bulk create multiple products
 * @route POST /api/v1/products/bulk
 * @param {Array<Object>} req.body - Array of product objects
 * @requires admin
 */
exports.bulkCreateProducts = async (req, res) => {
    try {
        if (!Array.isArray(req.body)) {
            return handleError(res, 400, 'Request body must be an array', new Error('Invalid input'));
        }

        const products = await Product.insertMany(req.body);
        return handleSuccess(res, 201, products);
    } catch (error) {
        return handleError(res, 400, 'Error creating products', error);
    }
};

/**
 * Update product stock quantity
 * @route PATCH /api/v1/products/:id/stock
 * @param {string} req.params.id - Product ID
 * @param {number} req.body.quantity - Stock quantity change (positive or negative)
 */
exports.updateStock = async (req, res) => {
    try {
        const { quantity } = req.body;

        if (typeof quantity !== 'number') {
            return handleError(res, 400, 'Quantity must be a number', new Error('Invalid input'));
        }
        
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $inc: { stock: quantity } },
            { 
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return handleError(res, 404, 'Product not found', new Error('Product not found'));
        }

        return handleSuccess(res, 200, product);
    } catch (error) {
        return handleError(res, 400, 'Error updating stock', error);
    }
};