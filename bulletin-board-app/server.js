var express        = require('express'),
    bodyParser     = require('body-parser'),
    methodOverride = require('method-override'),
    errorHandler   = require('errorhandler'),
    morgan         = require('morgan'),
    routes         = require('./backend'),
    api            = require('./backend/api');

var app = module.exports = express();

app.use(morgan('dev'));
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(methodOverride());
const path = require('path');

const publicAssets = [
  'app.js',
  'site.css',
  'node_modules/bootstrap/dist/css/bootstrap.min.css',
  'node_modules/vue/dist/vue.min.js',
  'node_modules/vue-resource/dist/vue-resource.min.js'
];

publicAssets.forEach((asset) => {
  app.get('/' + asset, (req, res) => {
    res.sendFile(path.join(__dirname, asset));
  });
});

app.use('/fonts', express.static(
  path.join(__dirname, 'fonts')
));

app.use('/node_modules/bootstrap/dist/fonts', express.static(
  path.join(__dirname, 'node_modules/bootstrap/dist/fonts')
));

var env = process.env.NODE_ENV;
if ('development' == env) {
  app.use(errorHandler({
    dumpExceptions: true,
    showStack: true
  }));
}

if ('production' == app.get('env')) {
  app.disable('x-powered-by');
}

app.get('/', routes.index);
app.get('/api/events', api.events);
app.post('/api/events', api.event);
app.delete('/api/events/:eventId', api.event);

if (require.main === module) {
  app.listen(8080);
  console.log('Magic happens on port 8080...');
}
