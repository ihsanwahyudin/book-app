import unittest
from unittest.mock import patch

from backend import app as books_app


class BooksTest(unittest.TestCase):
    def setUp(self):
        self.books = [
            {'id': 1, 'title': 'Dune', 'author': 'Frank Herbert', 'genre': 'Sci-Fi',
             'cover': '', 'rating': 4, 'pages': 100, 'status': 'want-to-read'},
            {'id': 2, 'title': '1984', 'author': 'George Orwell', 'genre': 'Dystopian',
             'cover': '', 'rating': 4, 'pages': 200, 'status': 'read'},
        ]
        books_patch = patch.object(books_app, 'books', self.books)
        books_patch.start()
        self.addCleanup(books_patch.stop)
        self.client = books_app.app.test_client()

    def test_search_and_genre_work_together(self):
        response = self.client.get('/api/books?q=herbert&genre=sci-fi')
        self.assertEqual([book['id'] for book in response.json], [1])
        self.assertEqual(self.client.get('/api/books?q=dune&genre=dystopian').json, [])
        self.assertEqual(self.client.get('/api/books?q=1984').json[0]['id'], 2)

    def test_genres_and_detail(self):
        self.assertEqual(self.client.get('/api/books/genres').json, ['Dystopian', 'Sci-Fi'])
        self.assertEqual(self.client.get('/api/books/1').json['title'], 'Dune')
        self.assertEqual(self.client.get('/api/books/99').status_code, 404)

    @patch.object(books_app, 'save_books')
    def test_add_to_library(self, save_books):
        response = self.client.put('/api/books/1', json={'status': 'want-to-read', 'in_library': True})
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json['in_library'])
        save_books.assert_called_once()

    @patch.object(books_app, 'save_books')
    def test_update_reading_progress(self, save_books):
        response = self.client.put('/api/books/1', json={'status': 'reading', 'current_page': 42})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json['current_page'], 42)
        self.assertTrue(response.json['last_read'])
        self.assertEqual(self.client.get('/api/books/1').json['current_page'], 42)
        save_books.assert_called_once()
