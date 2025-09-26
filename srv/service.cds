using my.bookshop as db from '../db/schema';
service BookShop{
    entity Books as projection on db.Books;
}