process.env.NODE_ENV = "test";

const request = require("supertest");
const app = require("../app");
const db = require("../db");

const testBook = {
  isbn: "1234567890",
  amazon_url: "http://example.com/book",
  author: "Test Author",
  language: "english",
  pages: 200,
  publisher: "Test Publisher",
  title: "Test Book",
  year: 2020
};

beforeEach(async function () {
  await db.query("DELETE FROM books");

  await db.query(
    `INSERT INTO books
      (isbn, amazon_url, author, language, pages, publisher, title, year)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      testBook.isbn,
      testBook.amazon_url,
      testBook.author,
      testBook.language,
      testBook.pages,
      testBook.publisher,
      testBook.title,
      testBook.year
    ]
  );
});

afterAll(async function () {
  await db.end();
});

describe("GET /books", function () {
  test("returns all books", async function () {
    const response = await request(app).get("/books");

    expect(response.statusCode).toBe(200);
    expect(response.body.books).toHaveLength(1);
    expect(response.body.books[0]).toEqual(testBook);
  });
});

describe("GET /books/:isbn", function () {
  test("returns one book", async function () {
    const response = await request(app).get(
      `/books/${testBook.isbn}`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body.book).toEqual(testBook);
  });

  test("returns 404 for an unknown ISBN", async function () {
    const response = await request(app).get("/books/not-found");

    expect(response.statusCode).toBe(404);
  });
});

describe("POST /books", function () {
  test("creates a book", async function () {
    const newBook = {
      isbn: "0987654321",
      amazon_url: "http://example.com/new-book",
      author: "New Author",
      language: "english",
      pages: 300,
      publisher: "New Publisher",
      title: "New Book",
      year: 2024
    };

    const response = await request(app)
      .post("/books")
      .send(newBook);

    expect(response.statusCode).toBe(201);
    expect(response.body.book).toEqual(newBook);
  });

  test("rejects invalid book data", async function () {
    const response = await request(app)
      .post("/books")
      .send({
        title: "Incomplete Book",
        pages: "two hundred"
      });

    expect(response.statusCode).toBe(400);
  });
});

describe("PUT /books/:isbn", function () {
  test("updates a book", async function () {
    const updateData = {
      amazon_url: "http://example.com/updated",
      author: "Updated Author",
      language: "english",
      pages: 350,
      publisher: "Updated Publisher",
      title: "Updated Book",
      year: 2025
    };

    const response = await request(app)
      .put(`/books/${testBook.isbn}`)
      .send(updateData);

    expect(response.statusCode).toBe(200);
    expect(response.body.book).toEqual({
      isbn: testBook.isbn,
      ...updateData
    });
  });

  test("rejects invalid update data", async function () {
    const response = await request(app)
      .put(`/books/${testBook.isbn}`)
      .send({
        title: "Incomplete Update",
        pages: "three hundred"
      });

    expect(response.statusCode).toBe(400);
  });

  test("returns 404 for an unknown ISBN", async function () {
    const updateData = {
      amazon_url: "http://example.com/updated",
      author: "Updated Author",
      language: "english",
      pages: 350,
      publisher: "Updated Publisher",
      title: "Updated Book",
      year: 2025
    };

    const response = await request(app)
      .put("/books/not-found")
      .send(updateData);

    expect(response.statusCode).toBe(404);
  });
});

describe("DELETE /books/:isbn", function () {
  test("deletes a book", async function () {
    const response = await request(app).delete(
      `/books/${testBook.isbn}`
    );

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      message: "Book deleted"
    });
  });

  test("returns 404 for an unknown ISBN", async function () {
    const response = await request(app).delete(
      "/books/not-found"
    );

    expect(response.statusCode).toBe(404);
  });
});