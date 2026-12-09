FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY --chmod=0644 devops/__init__.py devops/app.py devops/commun.py devops/qualite.py devops/ventes.py devops/stocks.py devops/scoring.py devops/derive.py devops/modele.json ./devops/
COPY --chmod=0644 donnees/qualite.csv donnees/transactions.csv donnees/inventaire.csv donnees/derive_ml.csv ./donnees/
RUN chmod 0755 /app/devops /app/donnees
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["python", "-m", "devops.app"]
