import express from 'express';
import { promises as fs } from 'fs';
import * as path from 'path';
import api from './api';
import * as middleware from './middleware';
import bodyParser from 'body-parser';
import * as Products from './products';
import * as Orders from './orders';
import cuid from 'cuid';

const productsFile = path.join(__dirname, '../data/full-products.json');

const port: number = process.env.PORT ? parseInt(process.env.PORT) : 3080;

const app: express.Application = express();

app.use(express.static(__dirname + '/public'));
app.use(bodyParser.json());
app.use(middleware.cors);

app.get('/', api.handleRoot);

app.get('/products', api.listProducts);
app.get('/products/:id', api.getProduct);
app.put('/products/:id', api.editProduct);
app.delete('/products/:id', api.deleteProduct);
app.post('/products', api.createProduct);

Products.list().then((products) => {
    if (products.length === 0) {
        console.log('No products found, loading from file');
        fs.readFile(productsFile, 'utf-8').then((data) => {
            const products = JSON.parse(data);
            products.forEach((product: any) => {
                if (!product.price) {
                    product.price = Math.floor(Math.random() * 100) + 1;
                }
                console.log('Creating product', product);
                Products.create(product);
            });
        }).then(() => {
            Products.list().then((products) => {
                if (products.length > 0) {
                    for (let i = 0; i < 5; i++) {
                        const order = {
                            _id: cuid(),
                            buyerEmail: `buyer${i}@example.com`,
                            products: [products[Math.floor(Math.random() * products.length)]._id],
                            status: 'CREATED' as 'CREATED'
                        };
                        console.log('Creating order', order);
                        Orders.create(order);
                    }
                }
            });
        });
    }
});

app.get('/orders', api.listOrders);
app.post('/orders', api.createOrder);

app.listen(port, () => console.log(`Server listening on port ${port}`));