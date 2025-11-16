# Book List Api

This is Api spec for Booklist API (tba later!).

## See Book

#### Method : Get

> /api/books/{id?}

## Add New Book

#### Method : Post

> /api/books

## Request Payload formal syntax

```json
{
  "bookName": string,
  "author": string,
  "year": number | null,
  "isReaded?" = false : true
}
```

### Req Payload Example

```json
{
  "bookName": "Nietzche Zarathusra (Indonesian)",
  "author": "Friedrich Nietzsche",
  "year": 2015,
  "isReaded": false
}
```

#### Res Payload Example (Success)

```json
{
  "id": 322387389729983298,
  "bookName": "Nietzche Zarathusra (Indonesian)",
  "author": "Friedrich Nietzsche",
  "year": 2015,
  "isReaded": false
}
```

#### Res Payload Example (error)

```json
{
  "errors": [
    {
      "msg": "BookName Can't be Empty!",
      "code": "EMFLD",
      "at": "bookName"
    }
  ]
}
```

## Edit Book

#### Method : Patch

> /api/books/

### Req Payload Example

```json
{
  "id": 322387389729983298,
  "editedField": {
    "isReaded": true
  }
}
```

### Res Payload Example (success)

```json
{
  "id": 322387389729983298,
  "bookName": "Nietzche Zarathusra (Indonesian)",
  "author": "Friedrich Nietzsche",
  "year": 2015,
  "isReaded": true
}
```

### Res Payload Example (error)

```json
{
  "errors": [
    {
      "msg": "No Updated Field",
      "code": "NOUPD",
      "at": "year"
    }
  ]
}
```

## Delete Book

#### Method : Delete

> /api/books/{id}

### Example

#### Return Code (Success) : 204

#### Return Code (Error) : 400
