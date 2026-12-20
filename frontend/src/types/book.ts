export interface Book {
  id: number;
  title: string;
  author: string;
  cover: string;
  rating: number;
  pages: number;
  genre: string;
  status: 'read' | 'reading' | 'want-to-read';
  in_library?: boolean;
  current_page?: number;
  last_read?: string;
}
