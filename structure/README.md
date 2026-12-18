# ShopEase – Products UI (React + Redux Toolkit + Bootstrap)

## Run / Chalane ka tarika
```bash
npm install
npm run dev      # http://localhost:5173
```

## Features
- Posts: list, search, tag filter, sort, pagination, detail with comments, add/edit/delete
- Todos: list, search, status filter, sort, pagination, random todo, tick/untick, detail, add/edit/delete
- Fully responsive (mobile first), full-screen forms on phones
- Home page: hero, categories, top-rated products
- Products page: search (debounced), category filter, sorting, pagination
- Product Detail: image gallery, price + discount, specs, reviews
- Add / Edit / Delete product (modal form + validation + toast)
- Loading, error and empty states

## Folder structure (aapka hi structure)
| Path | English | Hinglish |
|---|---|---|
| `src/api/axiosInstance.js` | Axios instance with base URL `https://dummyjson.com` | Base URL yahin set hai, baaki jagah sirf path likhna padta hai |
| `src/services/storeService.js` | All product API calls (list, search, category, single, add, update, delete) | Saare API calls yahan, UI ko URL nahi pata |
| `src/redux/productSlice.js` | State + async thunks | Poora data/state yahin manage hota hai |
| `src/redux/store.js` | Redux store | Store banata hai, `main.jsx` me Provider se jud'ta hai |
| `src/components/` | Header, Footer, ProductCard, ProductFilters, ProductFormModal, ConfirmModal, Pagination, Rating, Loader | Reusable chhote UI parts |
| `src/pages/` | Home, Products, ProductDetail | Poore pages |
| `src/routes/AppRoutes.jsx` | Routes: `/`, `/products`, `/products/:id` | URL ke hisaab se page |
| `src/services/postService.js` | All posts API calls | Posts ke saare API calls |
| `src/redux/postSlice.js` | Posts state + thunks | Posts ka poora data/state |
| `src/pages/Posts.jsx`, `PostDetail.jsx` | Posts list and detail | Posts ke pages |
| `src/components/PostCard, PostFilters, PostFormModal, TagList` | Posts UI parts | Posts ke chhote UI parts |
| `src/services/todoService.js` | All todos API calls | Todos ke saare API calls |
| `src/redux/todoSlice.js` | Todos state + thunks | Todos ka poora data/state |
| `src/pages/Todos.jsx`, `TodoDetail.jsx` | Todos list and detail | Todos ke pages |
| `src/components/TodoItem, TodoFilters, TodoFormModal` | Todos UI parts | Todos ke chhote UI parts |
| `src/utils/format.js` | price / date helpers | Price aur date format karne ke functions |

## Data flow
```
Page (dispatch) -> Redux thunk -> storeService -> axiosInstance -> API
                                      |
UI (useSelector) <- Redux state <-----+
```

## Important note about DummyJSON
Add / Update / Delete APIs are **fake** – DummyJSON returns a response but does not save anything.
So changes are stored in Redux (`localAdded`, `overrides`, `deletedIds`) and last until you refresh the page.

DummyJSON ke Add/Update/Delete **fake** hain – server me kuch save nahi hota. Isliye hum changes Redux me rakhte hain; page refresh karne par wapas original data aa jaata hai.
