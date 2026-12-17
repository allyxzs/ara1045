.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1045 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1045 demo

grafico:
	./bin/ara1045 grafico > assets/grafico.svg

serve:
	./bin/ara1045 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1045 grafico > /tmp/ara1045-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1045-grafico-check.svg
	./bin/ara1045 demo > /dev/null
	./bin/ara1045 evaluate exemplo/leituras.json > /dev/null

clean:
	rm -rf node_modules dist
