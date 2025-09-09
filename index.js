import express from "express"; 
import bodyParser from "body-parser"

const app = express(); 
const port = process.env.PORT || 3000;

//Middleware to serve static files from the 'public' directory 
//Tells express server to serve static files from the public directory 
//Express knows to look for styling files in the public directory 
app.use(express.static("public")); 

//Middleware to parse URL-encoded bodies for form data 
//Handles data sent from HTML forms 
//When user submits a form method = "POST", the data is sent in a format 
//that your server cant read directly. This parses the request body and adds it to req.body
app.use(bodyParser.urlencoded({extended: true}));


//Constructor for a blog post 
//Each post will have an id, a title, and content. 
function Post(id, title, content){ 
    this.id = id; 
    this.title = title; 
    this.content = content; 
}

//In-memory array to store posts and a counter for unique IDs 
let posts = []; 
let postIdCounter = 1; 

//Adding initial dummy posts to the page 
posts.push(new Post(postIdCounter++, "First Blog Post", "This is the content of my first post"));
posts.push(new Post(postIdCounter++, "Second Blog Post", "This is the content for my second blog post"));


//GET route for the home page that renders the EJS template 
app.get("/", (req, res) => {
    //res.render() --> Tells express to use its configured templating engine (EJS) to process a view file 
    //posts: posts will pass the posts array to the index.ejs file to be locally used 
    res.render("index.ejs", {posts: posts});
});

//POST route to handle new post creation 
//The post button with trigger the app.post('/create') method 
app.post("/create", (req, res) => {
    //Get the title and content from the submitted form data 
    //The form in index.ejs has two input fields named: title and content. This recieves the data from the req.body. 
    //Example req body: {title: 'User Title}, content: "User Content"}
    const newPostTitle = req.body["title"];
    const newPostContent = req.body["content"]; 

    //Create a new post object and add it to the posts array 
    const newPost = new Post(postIdCounter++, newPostTitle, newPostContent); 
    posts.push(newPost); 

    //Redirect the user back to the home page to see their new post 
    res.redirect("/"); 
});

//Getting a single post by its id 
app.get("/post/:id", (req, res) => {
    const postId = parseInt(req.params.id); 
    const postToUpdate = posts.find(post => post.id === postId);

    if(postToUpdate){
        res.render("post.ejs", {post: postToUpdate})
    } else {
        res.redirect("/")
    }
});

//Updating a post by id 
//Brings you to the update.ejs page 
//The colon tells the Express framework to treat this part of the path as a placeholder 
//Whatever value appears in this position in the URL is captured and stored in the req.params object 
//URL: /update/42 then req.params = {id: '42'}
app.get("/update/:id", (req, res) => {
    //Recieves the trailing id 
    //parseInt() converts the string '42' to an integer 
    const postId = parseInt(req.params.id); 
    //.find(...) --> Built in JS method. Iterates through each element in the array and executed a callback function on each one 
    //(post => post.id === postId) --> Callback function. Takes single argument, post. 
    //The post variable represents each individual element in the posts array as the loop runs 
    //Func is true if there is a post.id that equals 
    const postToUpdate = posts.find(post => post.id === postId);

    if(postToUpdate){
        res.render("update.ejs", {post: postToUpdate});
    } else {
        res.redirect("/"); //Redirect if the post is not found 
    }
});

//Handles update button when editing a post 
app.post("/update", (req, res) => {
    //Gather form data from update 
    const postId = parseInt(req.body.id); 
    const updatedTitle = req.body.title; 
    const updatedContent = req.body.content; 
    
    const postToUpdate = posts.find(post => post.id === postId); 

    if(postToUpdate){ 
        postToUpdate.title = updatedTitle; 
        postToUpdate.content = updatedContent; 
    }
    res.redirect("/"); 
});

//Removes the post based on which post was selected 
//The id is passed through the index.ejs 
app.post("/delete/:id", (req, res) => {
    const postId = parseInt(req.params.id); 
    const postIndex = posts.findIndex(post => post.id === postId); 

    //Ensures that a post was actually found in the array. If a match was found, postIndex will be 0 or greater 
    if(postIndex !== -1){ 
        //Splice is used to change the content of an array by removing, replacing, or adding elements 
        //First arg (postIndex) is the starting position to begin changing the array 
        //Second arg (1) is the number of elements to remove from that starting index 
        posts.splice(postIndex, 1); 
    }
    res.redirect("/"); 
});

//Start the server 
app.listen(port, () => {
    console.log(`Server running on port ${port}`)
})