# Putting Taskfyer online

You need a Linux server with Docker, and a domain name whose DNS record points
to that server. Ports 80 and 443 must be open.

1. Copy the project to the server.
2. Create `deploy/.env`:

       DOMAIN=tasks.example.com
       JWT_SECRET=<a long random string, for example from: openssl rand -hex 32>

3. From the project folder run:

       docker compose -f deploy/docker-compose.yaml up -d --build

4. Open `https://tasks.example.com`, register, create a project and share its
   invite link.

## More backend servers

    docker compose -f deploy/docker-compose.yaml up -d --scale backend=3

Live updates and uploaded files are stored in MongoDB, so any backend can serve
any request.

## Data

Everything, including uploaded files, is in the `taskfyer_mongo-data` volume.
To back it up:

    docker compose -f deploy/docker-compose.yaml exec -T mongo \
      mongodump --archive --db taskmanager > backup.archive

## Not included

Verification and password-reset emails need `USER_EMAIL` and `EMAIL_PASS` for the
backend; add them to its `environment` section if you want those features.
