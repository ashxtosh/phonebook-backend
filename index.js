require("dotenv").config()
const express = require("express")
const app = express()
// const cors = require("cors")
const Person = require("./models/person")
const morgan = require("morgan")

// app.use(cors())
app.use(express.static("dist"))
app.use(express.json())

morgan.token("body", (req) =>
  req.method === "POST" ? JSON.stringify(req.body) : undefined,
)

// const requestLogger = morgan(function (tokens, req, res)  {
//   const body = req.body
//   let person = {}
//   if (body) person = {
//     name: body.name,
//     number: body.number
//   }
//   return [
//     tokens.method(req, res),
//     tokens.url(req, res),
//     tokens.status(req, res),
//     tokens.res(req, res, 'content-length'), '-',
//     tokens['response-time'](req, res), 'ms',
//     JSON.stringify(person)

//   ].join(' ')
// })

app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms :body"),
)

let persons = [
  {
    id: "1",
    name: "Arto Hellas",
    number: "040-123456",
  },
  {
    id: "2",
    name: "Ada Lovelace",
    number: "39-44-5323523",
  },
  {
    id: "3",
    name: "Dan Abramov",
    number: "12-43-234345",
  },
  {
    id: "4",
    name: "Mary Poppendieck",
    number: "39-23-6423122",
  },
]

// express.static uses serve-static, whose index option defaults to index.html. So for GET / it resolves dist/index.html, finds it, and sends the response — it never calls next(), so the chain stops there and this route handler is now dead code.
// app.get("/", (request, response) => {
//   response.send('<h1>"hello world"</h1>')
// })

app.get("/api/persons", (request, response) => {
  Person.find({}).then((result) => {
    response.json(result)
  })
})

app.get("/info", (request, response) => {
  const len = Person.find({}).then((result) => result.length)

  const now = new Date()

  const message = `Phonebook has info for ${len} people <br>
    
    ${now}`
  response.send(message)
})

app.get("/api/persons/:id", (request, response) => {
  Person.findById(request.params.id)
    .then((p) => {
      response.json(p)
    })
    .catch((error) => response.status(404).end())
})

app.delete("/api/persons/:id", (request, response) => {
  const id = request.params.id
  persons = persons.filter((p) => p.id !== id)

  response.status(204).end()
})

app.post("/api/persons", (request, response) => {
  const body = request.body
  if (!body.name) {
    return response.status(400).json({
      error: "name missing",
    })
  }
  if (!body.number) {
    return response.status(400).json({
      error: "number missing",
    })
  }

  const person = new Person({
    name: body.name,
    number: body.number,
  })
  person.save().then((savedRecord) => {
    response.json(savedRecord)
  })
})

const unknownEndpoint = (request, response) => {
  response.status(404).send({ error: "unknown endpoint" })
}

app.use(unknownEndpoint)

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server Running on port ${PORT}`)
})
