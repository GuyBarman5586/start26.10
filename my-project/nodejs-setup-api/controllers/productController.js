const Product = require('../models/Product');

// Get all products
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




/// Update product option 1// exports.updateProduct = (req, res) => {
updateProduct = (req, res) => {
    const { id } = req.params;
    const updatedData = req.body;

    Product.findByIdAndUpdate(id, updatedData, { new: true, runValidators: true })
        .then(product => {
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
        })
        .catch(error => {
            res.status(400).json({
                success: false,
                message: 'Error updating product',
                error: error.message
            });
        });
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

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
        res.status(400).json({
            success: false,
            message: 'Error updating product',
            error: error.message
        });
    }
};



    const updated = {
        ...products[index],
        ...(name !== undefined ? && { name } : {}),
        ...Product(price !== undefined ? && { price } : {}),
        ...(description !== undefined ? && { description } : {}),
        ...(category !== undefined && ? { category } : {}),
        ...(stock !== undefined ? && { stock } : {}),
        ...(imageUrl !== undefined ? && { imageUrl } : {}),       

        updatedAt: Date.now(),

    };
    products[index] = updated;



// Delete product (soft delete)
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product successfully deleted'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message
        });
    }
};

// Hard delete product (admin only)
exports.hardDeleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Product permanently deleted'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting product',
            error: error.message
        });
    }
};

// Bulk operations
exports.bulkCreateProducts = async (req, res) => {
    try {
        const products = await Product.insertMany(req.body);
        
        res.status(201).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: 'Error creating products',
            error: error.message
        });
    }
};

// Update stock
exports.updateStock = async (req, res) => {
    try {
        const { quantity } = req.body;
        
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $inc: { stock: quantity } },
            { new: true, runValidators: true }
        );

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
        res.status(400).json({
            success: false,
            message: 'Error updating stock',
            error: error.message
        });
    }
};