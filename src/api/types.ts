export interface RegisterUserInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export interface AuthUser {
  email: string;
  username: string;
  bio: string | null;
  image: string | null;
  token: string;
}

export interface RegisteredUser extends AuthUser {
  id: number;
}

export interface RegisterUserResponse {
  user: RegisteredUser;
}

export interface LoginUserResponse {
  user: AuthUser;
}

export interface CreateArticleInput {
  title: string;
  description: string;
  body: string;
  tagList?: string[];
}

export interface ArticleAuthor {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: ArticleAuthor;
}

export interface ArticleResponse {
  article: Article;
}

export interface ArticlesListResponse {
  articles: Article[];
  articlesCount: number;
}

export interface ListArticlesParams {
  limit?: number;
}

export interface ApiErrorResponse {
  errors: Record<string, string[]>;
}

export interface ApiMessageErrorResponse {
  status: string;
  message: string;
}

export interface ApiResponse<T> {
  status: number;
  ok: boolean;
  json<R = T>(): Promise<R>;
}
