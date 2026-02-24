package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/YahiaJouini/sofclimb/internal/config"
	"github.com/YahiaJouini/sofclimb/routes"
)

func main() {
	config.LoadEnv()
	port, err := config.GetEnv("PORT")
	if err != nil {
		log.Fatal(err)
	}
	router := routes.InitializeRoutes()

	fmt.Println("Server running on port", port)
	log.Fatal(http.ListenAndServe(":"+port, router))
}
