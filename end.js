import express from 'express';
import cookieParser from "cookie-parser";
import session from "express-session";
import { users, products } from "./users.mjs";
import router from "./routers.mjs";

const app = express();

app.use(express.json());
app.use(cookieParser( "TimeRunsOut" ));
app.use(session({
  secret: "timeRunsOut",
  saveUninitialized: false,
  resave: false,
  cookie: {
    maxAge: 10000
  }
}))

const url = (req, res, next) => {
  console.log(`${req.method}  and ${req.url}`);
  next();
}

// const getUser = ( req, res, next ) => {
//   const { params: { id } } = req;
//   const parsedId = parseInt(id);
//   if( isNaN(parsedId) ) return res.status(401).send("invalid user ID")
//   const found = users.find( u => u.id == id)
//   if (!found) return res.status(402).send("user not found")
//   res.status(201).send(found);
//   next( )
// }

const getUserIn = (req, res, next) => { // app.use to register the mid globally
  const { params: {id} } = req;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return res.status(401).send({msg: "Invalid User Id"});
  const foundIn = users.findIndex( u => u.id === parsedId);
  if (foundIn === -1) return res.status(402).send({msg: "User not found"});
  req.foundIn = foundIn;
  next();
};

app.use(router);

app.post("/users/", (req, res) => {
  const { body, params:{id} } = req;
  console.log(body);
  const newUser = { id: users.length + 1, ...body};
  users.push(newUser);
  return res.status(200).send(newUser);
});

app.post("/auth/", (req, res) => {
  console.log("i am in auth")
  const { body: { name, password} } = req;
  const found = users.find( u => u.name == name );
  if (!found || found.password !== password) return res.status(401).send("Not authenticated");
  req.session.user = found;
  return res.status(200).send(found);
});

app.get("/auth/status/", (req, res) => {
  return req.session.user ? res.status(200).send(req.session.user) : res.status(401).send({msg: "Bad Credentials"})
});

app.put("/users/:id", getUserIn, (req, res) => {
  const { body, foundIn } = req;
  users[foundIn] = { id: users[foundIn].id, ...body};
  return res.sendStatus(200);
});

app.patch( "/users/:id", getUserIn, (req, res) => {
  const { foundIn, body} = req;
  users[foundIn] = {...users[foundIn], ...body};
  return res.sendStatus(201);
});

app.delete("/users/:id", getUserIn, (req, res) => {
  const { body, params: {id} } = req;
  const parsedId = parseInt(id);
  if (isNaN(parsedId)) return res.status(400).send("idnvalid ID");
  const foundIn = users.findIndex( u => u.id === parsedId);
  if(foundIn === -1) return res.status(401).send("user not found");
  users.splice(foundIn, 1);
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`connected at ${port}`);
});
