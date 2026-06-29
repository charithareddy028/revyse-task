.PHONY: up

up:
	docker build --no-cache -t crypto-dashboard .
	docker run -p 3000:3000 crypto-dashboard
