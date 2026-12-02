CREATE TABLE customers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    address TEXT NOT NULL
);

CREATE TABLE employees (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    role TEXT NOT NULL
);

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    author TEXT NOT NULL,
    genre TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
    stock_quantity INTEGER NOT NULL CHECK (stock_quantity >= 0)
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    order_date TIMESTAMP NOT NULL DEFAULT NOW(),
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id),
    product_id INTEGER NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL
);

INSERT INTO customers (name, email, address)
VALUES ('Aisha Bekova', 'aisha@gmail.com', 'Astana, Kabanbay Batyr 53, apt. 12'),
       ('Timur Nurzhanov', 'timur@gmail.com', 'Almaty, Abay Ave 10, apt. 5');

INSERT INTO employees (name, email, role)
VALUES ('Daniyar Sadykov', 'manager@bookshop.kz', 'Manager'),
       ('Aliya Seitova', 'aliya@bookshop.kz', 'Seller');

INSERT INTO products (name, author, genre, price, stock_quantity)
VALUES ('1984', 'George Orwell', 'Dystopia', 4500, 5),
       ('Dune', 'Frank Herbert', 'Sci-fi', 6000, 3),
       ('The Master and Margarita', 'Mikhail Bulgakov', 'Classic', 5000, 4),
       ('Harry Potter', 'J.K. Rowling', 'Fantasy', 7000, 6),
       ('Abai Zholy', 'Mukhtar Auezov', 'Classic', 5500, 2);
