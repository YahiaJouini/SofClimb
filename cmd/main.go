package main

import (
	"fmt"
	"log"
	"net/http"

	"github.com/YahiaJouini/sofclimb/internal/config"
	"github.com/gorilla/mux"
)

func main() {
	config.LoadEnv()
	port, err := config.GetEnv("PORT")
	if err != nil {
		log.Fatal(err)
	}
	router := mux.NewRouter()

	log.Fatal(http.ListenAndServe(":"+port, router))
	fmt.Println("Server running on port", port)

}
